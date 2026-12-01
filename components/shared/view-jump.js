/*
 * Role: "G then a letter" jumps between the full-screen views (Table, Gantt, Kanban, Mindmap, Dashboard,
 * Documents). Self-attaching: a page only has to load this file (with view-tabs.js, which does the navigation).
 *
 * The first G shows a small hint listing the letters, until it is dismissed (×, Échap, a click elsewhere, a jump,
 * or after HINT_MS); that is remembered in localStorage.
 *
 * The listener sits on window in the capture phase, so the letter after G never reaches a view's own single-key
 * shortcut (D = échéance, K = previous card in Triage). Nothing happens while a text field has focus or a menu,
 * picker or dialog is open.
 */
(function (global) {
  'use strict';

  var TARGETS = { t: 'table', g: 'gantt', k: 'kanban', m: 'mindmap', d: 'dashboard', o: 'docs' };
  var HINT_KEY = 'trello-cerveau:viewJumpHint';
  var ARM_MS = 1500;
  var HINT_MS = 8000;

  var armed = false;
  var timer = null;
  var hint = null;
  var dismissedNow = false; // fallback when localStorage is unavailable

  function hintDismissed() {
    if (dismissedNow) return true;
    try { return global.localStorage.getItem(HINT_KEY) === 'dismissed'; } catch (e) { return false; }
  }

  function isField(el) {
    return !!(el && (/^(input|textarea|select)$/i.test(el.tagName || '') || el.isContentEditable));
  }

  /** A closed dialog may stay in the page, hidden or fully transparent: only a visible one counts. */
  function isShown(el) {
    if (el.getClientRects && !el.getClientRects().length) return false;
    if (typeof global.getComputedStyle !== 'function') return true;
    if (global.getComputedStyle(el).visibility === 'hidden') return false;
    for (var n = el; n && n.nodeType !== 9; n = n.parentNode) {
      if (n.nodeType === 1 && global.getComputedStyle(n).opacity === '0') return false;
    }
    return true;
  }

  function overlayOpen() {
    var pickers = [global.LinearPick, global.NewCard, global.CardFields];
    if (pickers.some(function (p) { return p && p.isOpen && p.isOpen(); })) return true;
    var open = global.document.querySelectorAll('[role="dialog"], [role="menu"], [aria-modal="true"]');
    // The task side panel (task-focus.js) stays open while working in a view, so it does not block a jump.
    return Array.prototype.some.call(open, function (el) {
      return !(el.classList && el.classList.contains('tf-panel')) && isShown(el);
    });
  }

  /** The Documents popup (?embed=1) is a frame inside another view: it must not navigate on its own. */
  function embedded() {
    return /[?&]embed=1(&|$)/.test((global.location && global.location.search) || '');
  }

  function removeHint() {
    if (hint && hint.parentNode) hint.parentNode.removeChild(hint);
    hint = null;
  }

  function disarm() {
    armed = false;
    global.clearTimeout(timer);
    timer = null;
    if (!hint) return;
    dismissedNow = true;
    try { global.localStorage.setItem(HINT_KEY, 'dismissed'); } catch (e) { /* storage unavailable */ }
    removeHint();
  }

  function showHint() {
    var doc = global.document;
    var VT = global.ViewTabs;
    if (!doc.body || !VT) return;
    var text = Object.keys(TARGETS).map(function (letter) {
      var view = VT.VIEWS.filter(function (v) { return v.key === TARGETS[letter]; })[0];
      return letter.toUpperCase() + ' ' + (view ? view.label : TARGETS[letter]);
    }).join(' · ');
    var msg = doc.createElement('span');
    msg.className = 'hp-toast-msg';
    msg.textContent = 'G puis ' + text;
    var close = doc.createElement('button');
    close.type = 'button';
    close.className = 'hp-toast-btn hp-toast-btn--quiet';
    close.title = 'Fermer';
    close.setAttribute('aria-label', 'Fermer');
    var icon = doc.createElement('i');
    icon.className = 'ti ti-x';
    close.appendChild(icon);
    close.addEventListener('click', disarm);
    // Same floating message as the undo toast (history-panel.css).
    hint = doc.createElement('div');
    hint.className = 'hp-toast vj-hint';
    hint.setAttribute('role', 'status');
    hint.appendChild(msg);
    hint.appendChild(close);
    var VS = global.ViewShell;
    var px = VS && typeof VS.dockBottom === 'function' ? VS.dockBottom(12) : null;
    if (px != null) hint.style.bottom = px + 'px';
    doc.body.appendChild(hint);
  }

  function arm() {
    armed = true;
    global.clearTimeout(timer);
    if (!hintDismissed() && !hint) showHint();
    // While the hint is on screen the letter is still awaited, so there is time to read it.
    timer = global.setTimeout(disarm, hint ? HINT_MS : ARM_MS);
  }

  function onKey(e) {
    if (e.key === 'Shift' || e.key === 'CapsLock') return;
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing ||
      isField(e.target) || isField(global.document.activeElement) || embedded() || overlayOpen()) return disarm();
    var key = String(e.key || '').toLowerCase();
    if (!armed) {
      if (key === 'g' && !e.shiftKey && !e.repeat) {
        e.preventDefault();
        arm();
      }
      return;
    }
    if (e.repeat) return e.preventDefault(); // G held down is not "G G"
    disarm();
    if (key === 'escape') {
      e.preventDefault();
      e.stopImmediatePropagation(); // Échap only cancels the jump, it does not also close a panel
      return;
    }
    if (!Object.prototype.hasOwnProperty.call(TARGETS, key)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (global.ViewTabs) global.ViewTabs.go(TARGETS[key]);
  }

  function onPointerDown(e) {
    if (armed && !(hint && hint.contains(e.target))) disarm();
  }

  if (global.document && typeof global.addEventListener === 'function') {
    global.addEventListener('keydown', onKey, true);
    global.addEventListener('pointerdown', onPointerDown, true);
  }

  global.ViewJump = { TARGETS: TARGETS, HINT_KEY: HINT_KEY };
})(typeof window !== 'undefined' ? window : this);
