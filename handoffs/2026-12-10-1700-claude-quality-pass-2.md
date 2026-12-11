# Quality pass 2 (public pages, OpenGraph, API doc, launch.bat)
- **Agent:** claude
## Asked
ensure-high-quality: fix failing dashboard checks (OpenGraph, changelog page, /status, quick-start .bat, OpenAPI, READMEs, settings).
## Plan
- [x] changelog.html, status.html (read stamped build-info.json), shared site-page.css/js
- [x] OpenGraph + icon tags on index
- [x] openapi.json for the sync Worker
- [x] launch.bat (port 8443 kept: the Trello connector URL points to it, PORT env overrides, fails fast if taken)
- [x] settings footer links, dev-server clean URLs, test, changelog line
## Decisions
- Settings page and bilingual READMEs already existed: pass.
- Port 8443 kept on purpose.
## Files touched
changelog.html, status.html, openapi.json, launch.bat, index.html, settings.html, scripts/dev-server.js, components/shared/site-page.*, test/site-pages.test.js, CHANGELOG.md
## Retro
- **Verified how:** 2145 unit tests pass. NOT looked at in a browser: starting a local server was denied by the permission classifier.
- **Perfect?** no: check fails on priority-ui-mini-editors-api-mount.js (pre-existing, in OPEN.md). Deploy blocked by missing Cloudflare secrets (OPEN.md).
