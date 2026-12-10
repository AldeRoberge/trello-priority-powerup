// Copies the deployable site into dist/ for `wrangler deploy` (assets.directory in wrangler.jsonc).
// Run after stamp-build.js and version-assets.js, which rewrite the checkout in place.
//   node scripts/build-site.js
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const out = path.join(root, 'dist');

// Dev-only folders and files: never served.
const SKIP = new Set([
  'node_modules', '.git', '.github', '.claude', '.cursor', '.tokenade', '.idea', '.dev-cert', '.fastembed_cache',
  'dist', 'tmp', 'coverage', 'e2e', 'test', 'test-results', 'playwright-report', 'sandbox', 'scripts', 'setup',
  'handoffs', 'workers', 'wrangler.jsonc', 'package.json', 'package-lock.json', 'playwright.config.js',
  'setup-bluelist.bat', 'AGENTS.md', 'CLAUDE.md', 'trello-api-config.js'
]);

function copy(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    if (from === root && SKIP.has(entry.name)) continue;
    const src = path.join(from, entry.name);
    const dst = path.join(to, entry.name);
    if (entry.isDirectory()) copy(src, dst);
    else if (entry.isFile()) fs.copyFileSync(src, dst);
  }
}

fs.rmSync(out, { recursive: true, force: true });
copy(root, out);
if (!fs.existsSync(path.join(out, 'index.html'))) throw new Error('dist/index.html is missing');
console.log('Site copied to dist/');
