'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

describe('public site pages', () => {
  it('index, changelog and status carry OpenGraph tags', () => {
    for (const f of ['index.html', 'changelog.html', 'status.html']) {
      const html = read(f);
      for (const tag of ['og:title', 'og:description', 'og:image', 'og:url']) assert.ok(html.includes(tag), f + ' lacks ' + tag);
    }
  });
  it('openapi.json is valid and documents /health', () => {
    const spec = JSON.parse(read('openapi.json'));
    assert.ok(spec.paths['/health']);
  });
});
