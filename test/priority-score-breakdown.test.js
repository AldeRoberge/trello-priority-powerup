'use strict';

const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');
const { loadComponent } = require('./helpers/load');

describe('PriorityUI score breakdown (?)', () => {
  let PriorityUI;
  let calcBaseline;
  let scoreBreakdown;

  before(() => {
    loadComponent('priority/priority-ui.js');
    PriorityUI = global.PriorityUI;
    assert.ok(PriorityUI);
    calcBaseline = PriorityUI.calc.baseline;
    scoreBreakdown = PriorityUI.format.scoreBreakdown;
    assert.equal(typeof calcBaseline, 'function');
    assert.equal(typeof scoreBreakdown, 'function');
  });

  it('baseline parts sum to the displayed score', () => {
    const samples = [
      [0, 0, 0],
      [2, 2, 3],
      [3, 1, 4],
      [4, 0, 1],
      [8, 8, 2],
      [1, 3, 1],
      [3, 3, 2],
    ];
    for (const [impact, ease, empressement] of samples) {
      const result = calcBaseline({ impact, ease, empressement });
      const t = result.terms;
      const sum = t.impactShare + t.easeTerm + t.datePull + t.empressePull;
      assert.ok(
        Math.abs(sum - result.score) < 1e-9,
        `I=${impact} F=${ease} E=${empressement}: sum ${sum} != score ${result.score}`
      );
    }
  });

  it('tier line shows the inputs, the computed score and the resulting tier', () => {
    const inputs = { impact: 7, ease: 4, empressement: 'bientot' };
    const result = calcBaseline(inputs);
    const display = PriorityUI.resolveDisplay(result, inputs);
    assert.equal(
      PriorityUI.format.priorityWhy(result, display, inputs).text,
      'Urgence : Bientôt · Impact : 7/10 · Facilité : 4/10 · Score : 6.6/10 · Palier : Prioritaire'
    );
  });

  it('tier line keeps the urgency level with the Eisenhower formula', () => {
    const inputs = { impact: 8, ease: 2.5, empressement: 4 };
    const result = PriorityUI.calc.eisenhower(inputs);
    const why = PriorityUI.format.priorityWhy(result, PriorityUI.resolveDisplay(result, inputs), inputs);
    assert.match(why.text, /^Urgence : Au plus vite · Impact : 8\/10 · Facilité : 2\.5\/10 /);
    assert.ok(why.text.endsWith('Palier : ' + PriorityUI.tierFor(result.score).label));
  });

  it('tier line says the card is inutile when every input is at zero', () => {
    const inputs = { impact: 0, ease: 0, empressement: 0 };
    const result = calcBaseline(inputs);
    const display = PriorityUI.resolveDisplay(result, inputs);
    const why = PriorityUI.format.priorityWhy(result, display, inputs);
    assert.equal(display.inutile, true);
    assert.ok(why.text.endsWith('Score : 0.0/10 · Palier : ' + display.label));
  });

  it('badge label reads the score, the shown tier, urgency, impact and ease', () => {
    const inputs = { impact: 7, ease: 4, empressement: 'bientot' };
    const result = calcBaseline(inputs);
    const display = PriorityUI.resolveDisplay(result, inputs);
    assert.equal(
      PriorityUI.format.priorityAriaLabel(result, display, inputs, 'Prioritaire'),
      'Priorité : 6.6 sur 10, niveau Prioritaire, urgence : Bientôt, impact : 7 sur 10, facilité : 4 sur 10'
    );
  });

  it('baseline tooltip uses a plain formula and signed contributions (no Échéance/Empressement)', () => {
    const result = calcBaseline({ impact: 2, ease: 3, empressement: 0 });
    const breakdown = scoreBreakdown('baseline', result);
    assert.equal(breakdown.short, 'Comment ce score est calculé');
    assert.ok(breakdown.lines[0].includes('Comment ce score est calculé'));
    assert.equal(breakdown.lines[1], 'Impact + Facilité');
    assert.match(breakdown.text, /Impact \(niveau 2\) → \+/);
    assert.match(breakdown.text, /Facilité \(niveau 3\) → \+/);
    assert.match(breakdown.text, /Score = \d+\.\d \/ 10/);
    assert.equal(breakdown.text.includes('Urgence'), false);
    assert.equal(breakdown.text.includes('Pression'), false);
    assert.equal(breakdown.text.includes('Multiplicateur'), false);
    assert.equal(breakdown.text.includes('Atténuation'), false);
    assert.equal(breakdown.text.includes('Pénalité'), false);
  });

  it('shows Empressement in plain language when it applies', () => {
    const result = calcBaseline({ impact: 0, ease: 1, empressement: 4 });
    const breakdown = scoreBreakdown('baseline', result);
    assert.equal(breakdown.lines[1], 'Impact + Facilité + Empressement');
    assert.match(breakdown.text, /Empressement \(niveau 4\) → \+/);
  });

  it('shows Échéance (with a date fixe detail) in plain language when a due date is close', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const iso = tomorrow.toISOString().slice(0, 10);
    const result = calcBaseline({
      impact: 2,
      ease: 2,
      empressement: 0,
      dueDate: iso,
      dateFixe: true,
    });
    const breakdown = scoreBreakdown('baseline', result);
    assert.equal(breakdown.lines[1], 'Impact + Facilité + Échéance');
    assert.match(breakdown.text, /Échéance → date fixe \+/);
  });

  it('eisenhower tooltip explains thresholds in plain French', () => {
    const result = PriorityUI.calc.eisenhower({ urgency: 3, impact: 3, ease: 2 });
    const breakdown = scoreBreakdown('eisenhower', result);
    assert.equal(breakdown.short, 'Comment ce score est calculé');
    assert.ok(breakdown.text.includes('Urgent si le niveau est'));
    assert.ok(breakdown.text.includes('Important si le niveau est'));
    assert.ok(breakdown.text.includes('Quadrant'));
    assert.equal(breakdown.text.includes('Seuil urgent'), false);
  });
});
