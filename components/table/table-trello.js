/*
 * Role: Trello I/O for the Table view. Trello is the source of truth: every cell edit is written
 * straight to Trello (REST via the Power-Up token), then mirrored to the Google Sheet by the
 * Worker webhook (native fields) and by pushToSheet() (computed columns).
 * Reuses GanttTrello.loadBoard for records (score, progress, list...) and
 * PriorityTrello.restPutCard / createCard for writes.
 */
(function (global) {
  'use strict';

  var TABLE_KEY = 'tableSettings';

  function GT() {
    return global.GanttTrello;
  }
  function PT() {
    return global.PriorityTrello;
  }
  function ST() {
    return global.SheetsTrello;
  }
  function TM() {
    return global.TableModel;
  }

  async function getTableSettings(t) {
    var raw = await t.get('board', 'shared', TABLE_KEY);
    var cols = raw && raw.columns;
    // Once connected, the Sheet's column set is the shared source (kept in googleSheetsSettings).
    var sheet = ST() ? await ST().getSettings(t) : null;
    return {
      columns: TM().normalizeColumns(cols && cols.length ? cols : sheet && sheet.columns),
      widths: raw && raw.widths && typeof raw.widths === 'object' ? raw.widths : {},
    };
  }

  async function saveColumns(t, columns) {
    var cols = TM().normalizeColumns(columns);
    var prev = await t.get('board', 'shared', TABLE_KEY);
    await t.set('board', 'shared', TABLE_KEY, { columns: cols, widths: (prev && prev.widths) || {} });
    var sheet = await ST().getSettings(t);
    sheet.columns = cols;
    await ST().saveSettings(t, sheet);
    return cols;
  }

  async function saveWidths(t, widths) {
    var prev = await t.get('board', 'shared', TABLE_KEY);
    var cols = prev && prev.columns;
    await t.set('board', 'shared', TABLE_KEY, { columns: cols, widths: widths });
  }

  /** Catégorie custom field values by card id (empty map when Custom Fields is unavailable). */
  async function loadCategories(t) {
    var out = { map: Object.create(null), fieldId: null, available: false };
    var boardId = await t.board('id').then(function (b) {
      return b.id;
    });
    var fields = await ST().trelloRest(t, '/boards/' + boardId + '/customFields');
    if (!fields.ok) return out;
    var field = (fields.data || []).filter(function (f) {
      return f.name === 'Catégorie' && f.type === 'text';
    })[0];
    if (!field) return out;
    out.fieldId = field.id;
    out.available = true;
    var cards = await ST().trelloRest(t, '/boards/' + boardId + '/cards?filter=open&fields=id&customFieldItems=true');
    if (cards.ok) {
      (cards.data || []).forEach(function (c) {
        var item = (c.customFieldItems || []).filter(function (i) {
          return i.idCustomField === field.id;
        })[0];
        if (item && item.value && item.value.text) out.map[c.id] = item.value.text;
      });
    }
    return out;
  }

  var syncing = Object.create(null);

  /**
   * A card in a Completed list is a finished card: shows 100 % right away and saves it in the background
   * (subtasks included). Canceled lists are left alone. Shared by Table and Kanban through load().
   */
  function syncCompleted(t, rows) {
    var todo = (rows || []).filter(function (r) {
      return r && r.statutKey === 'completed' && !(typeof r.progress === 'number' && r.progress >= 100) && !syncing[r.id];
    });
    var CT = global.CompletionTrello;
    todo.forEach(function (r) { r.progress = 100; });
    if (!todo.length || !CT || typeof CT.saveProgressTree !== 'function') return Promise.resolve([]);
    var chain = Promise.resolve();
    todo.forEach(function (r) {
      syncing[r.id] = true;
      chain = chain.then(function () {
        return CT.saveProgressTree(t, [{ id: r.id }], 100).catch(function () { /* retried at the next load */ });
      }).then(function () { delete syncing[r.id]; });
    });
    return chain.then(function () { return todo.map(function (r) { return r.id; }); });
  }

  /** Everything the grid needs: rows (board order), lists, category field info. */
  async function load(t) {
    var board = await GT().loadBoard(t);
    var cats = await loadCategories(t).catch(function () {
      return { map: Object.create(null), fieldId: null, available: false };
    });
    var rows = board.cards.map(function (rec) {
      return TM().rowFromRecord(rec, cats.map[rec.id]);
    });
    var ordered = TM().orderByLists(rows, board.lists);
    var enriched = TM().enrichLists(board.lists, board.settings, global.StatutMatch);
    syncCompleted(t, ordered);
    return {
      lists: enriched,
      rows: ordered,
      categoryFieldId: cats.fieldId,
      categoryAvailable: cats.available,
    };
  }

  function need(res) {
    if (res && res.ok === false) {
      var err = new Error(res.reason || 'trello-write-failed');
      err.reason = res.reason;
      throw err;
    }
    return res;
  }

  async function ensureAuth(t) {
    var res = await GT().ensureRestAuthorized(t);
    if (!res.ok) {
      var err = new Error(res.reason || 'not-authorized');
      err.reason = res.reason || 'not-authorized';
      throw err;
    }
  }

  async function saveName(t, id, name) {
    await ensureAuth(t);
    need(await PT().restPutCard(t, id, { name: name }));
  }

  /** `row.fullDesc` still holds the hidden Blue List metadata; only the visible text is replaced. */
  async function saveDesc(t, row, visible) {
    await ensureAuth(t);
    var dm = global.DescMeta;
    var meta = dm && typeof dm.splitDesc === 'function' ? dm.splitDesc(row.fullDesc).meta : {};
    var full = dm && typeof dm.joinDesc === 'function' ? dm.joinDesc(visible, meta) : visible;
    need(await PT().restPutCard(t, row.id, { desc: full }));
    return full;
  }

  async function moveCard(t, id, listId, pos) {
    await ensureAuth(t);
    var body = { idList: listId };
    if (pos != null) body.pos = pos;
    need(await PT().restPutCard(t, id, body));
  }

  async function reorderCard(t, id, pos) {
    await ensureAuth(t);
    need(await PT().restPutCard(t, id, { pos: pos }));
  }

  /**
   * Moves a whole list (Kanban column) so it lands at `index` among the board's other open lists.
   * Positions are read from Trello at drop time (t.lists() carries order but not `pos`).
   * Resolves { pos, prevPos }.
   */
  async function moveList(t, listId, index) {
    await ensureAuth(t);
    var boardId = await t.board('id').then(function (b) {
      return b.id;
    });
    var res = need(await ST().trelloRest(t, '/boards/' + boardId + '/lists?filter=open&fields=id,pos'));
    var all = (res.data || []).slice().sort(function (a, b) {
      return a.pos - b.pos;
    });
    var moved = all.filter(function (l) {
      return l.id === listId;
    })[0];
    var siblings = all.filter(function (l) {
      return l.id !== listId;
    });
    var pos = TM().dropPos(siblings, Math.max(0, Math.min(index, siblings.length)));
    need(await ST().trelloRest(t, '/lists/' + listId, 'PUT', { pos: pos }));
    return { pos: pos, prevPos: moved ? moved.pos : null };
  }

  async function saveCategory(t, cardId, fieldId, text) {
    await ensureAuth(t);
    var res = await ST().trelloRest(
      t,
      '/cards/' + cardId + '/customField/' + fieldId + '/item',
      'PUT',
      text ? { value: { text: text } } : { value: '' }
    );
    need(res);
  }

  async function createRow(t, name, listId, pos) {
    await ensureAuth(t);
    var res = await PT().createCard(t, { name: name, idList: listId, pos: pos != null && pos !== '' ? pos : 'bottom' });
    return need(res);
  }

  async function archiveCard(t, id) {
    await ensureAuth(t);
    need(await PT().restPutCard(t, id, { closed: true }));
  }

  async function unarchiveCard(t, id) {
    await ensureAuth(t);
    need(await PT().restPutCard(t, id, { closed: false }));
  }

  async function pushToSheet(t, rows) {
    var settings = await ST().getSettings(t);
    if (!ST().isConnected(settings)) return { ok: false, reason: 'not-connected' };
    return ST().pushComputed(settings, TM().pushPayload(rows));
  }

  global.TableTrello = {
    syncCompleted: syncCompleted,
    getTableSettings: getTableSettings,
    saveColumns: saveColumns,
    load: load,
    saveWidths: saveWidths,
    saveName: saveName,
    saveDesc: saveDesc,
    moveCard: moveCard,
    reorderCard: reorderCard,
    moveList: moveList,
    saveCategory: saveCategory,
    createRow: createRow,
    archiveCard: archiveCard,
    unarchiveCard: unarchiveCard,
    pushToSheet: pushToSheet,
  };
})(typeof window !== 'undefined' ? window : this);
