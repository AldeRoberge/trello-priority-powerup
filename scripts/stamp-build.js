const fs = require('fs');
const path = require('path');
const { commitToken } = require('./version-assets');

const root = path.join(__dirname, '..');
const target = path.join(root, 'build-info.json');
const changelog = path.join(root, 'CHANGELOG.md');

/**
 * Reads the `## AAAA-MM-JJ` sections of CHANGELOG.md, newest first.
 * Each `- ` line under a section becomes one item.
 */
function parseChangelog(text, limit = 10) {
  const releases = [];
  let current = null;
  for (const line of String(text || '').split(/\r?\n/)) {
    const heading = /^##\s+(\d{4}-\d{2}-\d{2})\b/.exec(line);
    if (heading) {
      current = { date: heading[1], items: [] };
      releases.push(current);
      continue;
    }
    const item = /^\s*-\s+(.+)$/.exec(line);
    if (item && current) current.items.push(item[1].trim());
  }
  return releases.slice(0, limit);
}

const VERSION_BASE = '1.0';

/**
 * `MAJOR.MINOR.BUILD`: BUILD is the CI run number on GitHub, else the commit count of the local checkout.
 * Returns '' when neither is known, so the build never invents a number.
 */
function buildVersion(env, localCount) {
  const run = Number(env && env.GITHUB_RUN_NUMBER);
  const build = Number.isInteger(run) && run > 0 ? run : Number(localCount);
  return Number.isInteger(build) && build > 0 ? VERSION_BASE + '.' + build : '';
}

/** Link to the CI run that produced this build, '' outside CI. */
function runUrl(env) {
  if (!env || !env.GITHUB_RUN_ID || !env.GITHUB_REPOSITORY) return '';
  return (env.GITHUB_SERVER_URL || 'https://github.com') + '/' + env.GITHUB_REPOSITORY + '/actions/runs/' + env.GITHUB_RUN_ID;
}

function localCommitCount() {
  try {
    return Number(require('child_process').execSync('git rev-list --count HEAD', { cwd: root, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim());
  } catch (e) {
    return 0;
  }
}

function stamp() {
  const builtAt = new Date().toISOString();
  const info = { builtAt };
  const version = buildVersion(process.env, process.env.GITHUB_RUN_NUMBER ? 0 : localCommitCount());
  if (version) info.version = version;
  const commit = commitToken(process.env.GITHUB_SHA || '');
  if (commit) info.commit = commit;
  const run = runUrl(process.env);
  if (run) info.runUrl = run;
  const text = fs.existsSync(changelog) ? fs.readFileSync(changelog, 'utf8') : '';
  info.releases = parseChangelog(text);
  fs.writeFileSync(target, JSON.stringify(info, null, 2) + '\n');
  console.log('Stamped build-info.json:', builtAt, '· releases:', info.releases.length);
}

if (require.main === module) stamp();

module.exports = { parseChangelog, buildVersion, runUrl };
