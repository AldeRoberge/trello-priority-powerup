# Rename the app to Blue List

- **Agent:** claude (Opus 5.5)
- **Asked at:** 2026-12-10 10:36 (local)
- **Finished at:** 2026-12-10

## Asked
Rename the app from "Trello Cerveau" to "Blue List", and rename the GitHub repo too.

## Plan
- [x] Replace the display name (UI, docs, assistant prompts, README pair, AGENTS.md, tests)
- [x] Keep stored identifiers (localStorage keys, `<!--cerveau-meta-->` blocks, `autoOpenCerveau`, Outlook extension name, CSS classes)
- [x] changelog line
- [x] unit tests pass (2143); `npm run check` fails only on the known mini-editors file (OPEN.md)
- [ ] repo rename (needs owner OK: GitHub Pages URL changes, Trello connector URL must follow)

## Decisions
- Lowercase `cerveau` and `trello-priority-powerup/...` strings are storage formats or keys on real boards and browsers: renaming them would orphan data, so they stay.
- "Paramètres du Cerveau" becomes "Paramètres de Blue List".
- Debug log tag `[Cerveau]` and internal function names stay (not visible to users).

## Files touched
- Display strings across `*.html`, `components/**`, `docs/**`, `README*.md`, `AGENTS.md`, `package.json`, tests that assert the name.

## Changelog line
- Nouveau nom : l’application s’appelle maintenant Blue List.

## Retro
- **Duration:** ~20 min
- **Verified how:** `npm run check`, `npm run test:unit`.
- **Wasted time on:** nothing.
- **Faster next time:** n/a
- **Perfect?** no: repo rename pending owner decision.
- **Follow-up:** see OPEN.md.
