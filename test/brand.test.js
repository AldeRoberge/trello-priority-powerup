'use strict';

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { loadComponent, clearComponentCache } = require('./helpers/load');

describe('PriorityBrand', () => {
  beforeEach(() => {
    clearComponentCache();
    delete global.PriorityBrand;
    delete global.PriorityRestConfig;
    delete global.PriorityUI;
  });

  it('exposes customizable appName defaulting to Trello Cerveau', () => {
    const g = loadComponent('shared/brand.js');
    assert.equal(g.PriorityBrand.appName, 'Trello Cerveau');
    assert.equal(g.PriorityBrand.getAppName(), 'Trello Cerveau');
  });

  it('getAppName trims and falls back when empty', () => {
    const g = loadComponent('shared/brand.js');
    g.PriorityBrand.appName = '  Nova  ';
    assert.equal(g.PriorityBrand.getAppName(), 'Nova');
    g.PriorityBrand.appName = '   ';
    assert.equal(g.PriorityBrand.getAppName(), 'Trello Cerveau');
  });

  it('pageTitle is "App · Page" with a middle dot, or the app name alone', () => {
  const g = loadComponent('shared/brand.js');
  assert.equal(g.PriorityBrand.pageTitle('Gantt'), 'Trello Cerveau · Gantt');
  assert.equal(g.PriorityBrand.pageTitle(' Marque '), 'Trello Cerveau · Marque');
  assert.equal(g.PriorityBrand.pageTitle(''), 'Trello Cerveau');
  assert.equal(g.PriorityBrand.pageTitle(), 'Trello Cerveau');
 });

 it('applyDocumentTitle writes the page title on the given document', () => {
  const g = loadComponent('shared/brand.js');
  const doc = { title: '' };
  assert.equal(g.PriorityBrand.applyDocumentTitle(doc, 'Bienvenue'), 'Trello Cerveau · Bienvenue');
  assert.equal(doc.title, 'Trello Cerveau · Bienvenue');
  g.PriorityBrand.applyDocumentTitle(doc);
  assert.equal(doc.title, 'Trello Cerveau');
 });

 it('PriorityUI DEFINE_PRIORITY_LABEL follows brand name', () => {
    loadComponent('shared/brand.js');
    const g = loadComponent('priority/priority-ui.js');
    assert.equal(g.PriorityUI.DEFINE_PRIORITY_LABEL, 'Trello Cerveau');
  });

  it('rest-config picks up brand appName', () => {
    const g = loadComponent('shared/brand.js');
    g.PriorityBrand.appName = 'Renamed';
    loadComponent('shared/rest-config.js');
    assert.equal(g.PriorityRestConfig.appName, 'Renamed');
  });
});
