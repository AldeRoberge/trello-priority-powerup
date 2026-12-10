# Rename to Blue List, deploy to bluelist.io
- **Agent:** claude (Sonnet 5.5)
- **Asked at:** 2026-12-10
- **Finished at:** 2026-12-10

## Asked
Rename the product to Blue List, deploy to the bluelist.io domains, script the Cloudflare setup and runner install like storage.

## Plan
- [x] Rename visible strings (kept internal ids: autoOpenCerveau, [Cerveau] log prefix, Outlook extension name, so saved data keeps working)
- [x] wrangler.jsonc + scripts/build-site.js (dist/), deploy.yml replaces static.yml
- [x] scripts/setup-bluelist.ps1 + setup-bluelist.bat (secrets, zones, DNS, 301 redirects, first deploy, -Runner)
- [x] Data Worker WORK_ASSETS_ORIGIN -> https://bluelist.io
- [ ] GitHub repo rename + local folder rename (user-confirmed, after merge)

## Decisions
- bluelist.io is main; .cloud/.dev/.work and www redirect (assumed, not confirmed).
- Repo is public: GitHub-hosted runner by default; -Runner refuses on public repos.

## Files touched
wrangler.jsonc, scripts/build-site.js, scripts/setup-bluelist.ps1, setup-bluelist.bat, .github/workflows/deploy.yml, .github/DEPLOYMENT.md, workers/trello-sheet-sync, ~45 files of strings.

## Changelog line
Done (2026-12-10).

## Retro
- Verified: npm run test:unit, build-site, wrangler deploy --dry-run, PowerShell parse. Not run: setup script end to end, real deploy, browser look.
- Follow-up: components/shared/setup-guide.js still builds owner.github.io URLs for forks. npm run check fails on priority-ui-mini-editors-api-mount.js (1738 lines), pre-existing.
