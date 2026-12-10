# Open follow-ups

One line each: `YYYY-MM-DD <agent>: what is left, and the exact command or decision that finishes it.`
Delete a line when it is done. Ideas outside a task's scope go here too, with their evidence.

2026-12-09 claude: `npm run check` fails: `components/priority/priority-ui-mini-editors-api-mount.js` grew from 1703 to 1738 lines. Split it, then `node scripts/check-structure.js --update-baseline`.
2026-12-09 claude: no /brand, /changelog or /tests pages (ensure-high-quality items 30 to 32). Start with /changelog: `build-info.json` already holds `releases`; add `changelog.html` using the shared view shell and link it from settings.html footer.
2026-12-09 claude: 53 `text-transform: uppercase` rules in components/**/*.css (item 28). List with `rg "text-transform: *uppercase" components --glob *.css`, replace with sentence case, check each view.
2026-12-09 claude: URL state (item 23) only covers view tabs and `hl`; open menus, dialogs, filters, sort and search are not in the URL. Needs a shared `UrlState` helper in components/shared/, then wire Table, Kanban, Gantt first.
2026-12-09 claude: no launch.bat / setup.bat (item 12); dev server is `npm run dev` on port 8443 (PORT env). Add the .bat pair with a `pause` guard, ASCII only.
2026-12-09 claude: browser console tagging, global error toast, crash report, health, backups (items 17 to 19, 2): audit says n/a or partial for a static Trello Power-Up; confirm with the owner before building them for the Worker (workers/trello-sheet-sync).
- 2026-12-10 · claude: Deploy to bluelist.io fails at "Check the Cloudflare secrets exist" (run 48619909577): CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID are empty on Assembly-Point/trello-priority-powerup. Not a code bug; owner runs `.\setup-bluelist.bat` (signed in to gh as a repo admin), then re-runs the workflow.
- 2026-12-10 · claude: the landing page (`index.html`) advertises a Calendar view that does not exist yet. Build it, or remove "calendrier" from the last `.bl-proofs` item.
- 2026-12-10 · claude: optional, in the Trello Power-Up admin set the connector URL to `https://bluelist.io/connector.html` (saves the redirect from `/index.html`).
- 2026-12-10 · Blue List: pre-existing check failure priority-ui-mini-editors-api-mount.js over 1500 lines; split it. setup-guide.js github.io URLs for forks.
