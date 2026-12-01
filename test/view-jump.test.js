'use strict';

// "G then a letter" jumps between the full-screen views (components/shared/view-jump.js), run in a vm context.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { findAll, textOf, createDocument, createTimers } = require('./helpers/fake-dom');

const ROOT = path.join(__dirname, '..');
const PAGES = ['table', 'gantt', 'kanban', 'mindmap', 'dashboard', 'docs'];

function setup(opts) {
  const o = opts || {};
  const doc = createDocument();
  const timers = createTimers();
  const store = o.store || {};
  const visited = [];
  const listeners = {};
  const overlays = [];
  doc.querySelectorAll = () => overlays;
  const page = o.page || 'table.html';
  const win = {
    document: doc,
    setTimeout: timers.setTimeout,
    clearTimeout: timers.clearTimeout,
    addEventListener(type, fn, capture) { listeners[type] = { fn, capture }; },
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
    },
    location: {
      href: 'https://x.test/app/' + page + (o.search || '') + '#ctx',
      pathname: '/app/' + page,
      search: o.search || '',
      hash: '#ctx',
      assign: (url) => visited.push(url),
    },
  };
  const ctx = vm.createContext({ window: win, document: doc, URL, URLSearchParams });
  for (const file of ['view-tabs.js', 'view-jump.js']) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, 'components', 'shared', file), 'utf8'), ctx);
  }
  function press(key, extra) {
    const seen = { prevented: false, stopped: false };
    listeners.keydown.fn(Object.assign({
      key,
      target: doc.body,
      preventDefault() { seen.prevented = true; },
      stopImmediatePropagation() { seen.stopped = true; },
    }, extra));
    return seen;
  }
  const hints = () => findAll(doc.body, (n) => n.classList.contains('vj-hint'));
  return { win, doc, timers, store, visited, listeners, overlays, press, hints };
}

test('G then a letter opens that view and keeps the Trello context', () => {
  const cases = { t: 'table', g: 'gantt', k: 'kanban', m: 'mindmap', d: 'dashboard', o: 'docs' };
  for (const [letter, name] of Object.entries(cases)) {
    const env = setup({ page: name === 'table' ? 'gantt.html' : 'table.html', search: '?a=1' });
    env.press('g');
    const second = env.press(letter);
    assert.deepEqual(env.visited, ['https://x.test/app/' + name + '.html?a=1#ctx'], 'G ' + letter);
    assert.ok(second.prevented && second.stopped, 'the letter does not reach the view shortcuts');
  }
});

test('the listener runs before the views (window, capture phase)', () => {
  assert.equal(setup().listeners.keydown.capture, true);
});

test('a letter alone does nothing, and the view you are on stays put', () => {
  const env = setup();
  assert.equal(env.press('d').stopped, false);
  env.press('g');
  env.press('t');
  assert.deepEqual(env.visited, []);
});

test('an unknown second letter is left to the view', () => {
  const env = setup();
  env.press('g');
  const seen = env.press('s');
  assert.equal(seen.stopped, false);
  assert.equal(seen.prevented, false);
  env.press('k');
  assert.deepEqual(env.visited, [], 'the prefix is spent');
});

test('ignored while typing, with a modifier, with an overlay open and in the document popup', () => {
  const env = setup();
  const blocked = [{ target: { tagName: 'INPUT' } }, { target: { tagName: 'DIV', isContentEditable: true } }, { ctrlKey: true }, { metaKey: true }, { altKey: true }];
  for (const extra of blocked) {
    env.press('g', extra);
    env.press('k', extra);
  }
  env.overlays.push({ getClientRects: () => [{}] });
  env.press('g');
  env.press('k');
  assert.deepEqual(env.visited, []);

  const popup = setup({ search: '?embed=1' });
  popup.press('g');
  popup.press('k');
  assert.deepEqual(popup.visited, []);
});

test('a closed dialog left in the page does not block the shortcut', () => {
  const env = setup();
  env.overlays.push({ getClientRects: () => [] });
  env.press('g');
  env.press('k');
  assert.equal(env.visited.length, 1);
});

test('the task side panel stays open while working, so it does not block the shortcut', () => {
  const env = setup();
  env.overlays.push({ classList: { contains: (c) => c === 'tf-panel' }, getClientRects: () => [{}] });
  env.press('g');
  env.press('k');
  assert.equal(env.visited.length, 1);
});

test('the prefix expires, and a click cancels it', () => {
  const env = setup({ store: { 'trello-cerveau:viewJumpHint': 'dismissed' } });
  env.press('g');
  env.timers.run(1500);
  env.press('k');
  env.press('g');
  env.listeners.pointerdown.fn({ target: env.doc.body });
  env.press('k');
  assert.deepEqual(env.visited, []);
});

test('first use shows the hint; closing it is remembered', () => {
  const env = setup();
  env.press('g');
  assert.equal(env.hints().length, 1);
  assert.match(textOf(env.hints()[0]), /T Tableau · G Gantt · K Kanban · M Mindmap · D Dashboard · O Documents/);
  findAll(env.hints()[0], (n) => n.tag === 'button')[0].fire('click');
  assert.equal(env.hints().length, 0);
  assert.equal(env.store[env.win.ViewJump.HINT_KEY], 'dismissed');

  const next = setup({ store: env.store });
  next.press('g');
  assert.equal(next.hints().length, 0);
});

test('the letter is awaited while the hint is up; Échap and the timeout dismiss it', () => {
  const slow = setup();
  slow.press('g');
  slow.timers.run(1500);
  slow.press('k');
  assert.equal(slow.visited.length, 1);

  const esc = setup();
  esc.press('g');
  assert.equal(esc.press('Escape').stopped, true);
  assert.equal(esc.hints().length, 0);
  assert.equal(esc.store[esc.win.ViewJump.HINT_KEY], 'dismissed');

  const idle = setup();
  idle.press('g');
  idle.timers.run(8000);
  assert.equal(idle.hints().length, 0);
  assert.equal(idle.store[idle.win.ViewJump.HINT_KEY], 'dismissed');
});

test('every full-screen view page loads view-jump.js after view-tabs.js', () => {
  for (const name of PAGES) {
    const html = fs.readFileSync(path.join(ROOT, name + '.html'), 'utf8');
    const tabs = html.indexOf('components/shared/view-tabs.js');
    assert.ok(tabs >= 0 && html.indexOf('components/shared/view-jump.js') > tabs, name + '.html');
    assert.ok(html.includes('history-panel.css'), name + '.html styles the hint');
  }
});
