'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { buildVersion, runUrl } = require('../scripts/stamp-build');

describe('stamp-build version', () => {
  it('uses the CI run number as the build number', () => {
    assert.equal(buildVersion({ GITHUB_RUN_NUMBER: '212' }, 0), '1.0.212');
  });

  it('falls back to the local commit count', () => {
    assert.equal(buildVersion({}, 640), '1.0.640');
  });

  it('gives no version when no build number is known', () => {
    assert.equal(buildVersion({}, 0), '');
    assert.equal(buildVersion({ GITHUB_RUN_NUMBER: 'abc' }, NaN), '');
  });

  it('links the CI run only when it is known', () => {
    assert.equal(runUrl({}), '');
    assert.equal(
      runUrl({ GITHUB_RUN_ID: '9', GITHUB_REPOSITORY: 'o/r', GITHUB_SERVER_URL: 'https://github.com' }),
      'https://github.com/o/r/actions/runs/9',
    );
  });
});
