# Kanban calmer (ghost chips, one header icon, edge fade)
- **Agent:** claude (Sonnet 5.5)
- **Asked at:** 2026-12-07 09:30 (local)
- **Finished at:** 2026-12-07 10:05

## Asked
Apply the vvd UI design skill to the Kanban screenshot. Reading taken: audit it, then implement all five findings.

## Plan
- [x] empty chips nearly invisible until card hover or focus
- [x] one glyph per column header (leading list emoji replaces status icon)
- [x] zero count dimmed, place text contrast, right-edge fade when columns are off-screen
- [x] blank band under the board: not changed (see Decisions)
- [x] changelog line, unit test for the emoji split

## Decisions
- Slots stay reserved (ChipSlots), so nothing shifts; coarse pointers keep opacity 0.45.
- The band under the board in the screenshot looks like the Trello iframe, not `.kb-board`; `.tp-page--kanban` already fills 100vh.
- Added the missing `chip-slots.js` to `sandbox/e2e/kanban.html` (the harness crashed on `ChipSlots.slots`).

## Files touched
- `components/kanban/kanban-model.js`, `kanban-ui-smart.js`, `kanban-ui.css`
- `components/shared/view-shell.css`, `sandbox/e2e/kanban.html`, `test/kanban-model.test.js`, `CHANGELOG.md`

## Changelog line
Kanban plus calme : valeurs vides au survol, une seule icône par colonne, bord droit estompé (CHANGELOG.md, 2026-12-07).

## Retro
- **Duration:** 35 min.
- **Verified how:** unit tests (kanban-model), one render in the sandbox harness at 900 px wide. Emoji header and hover state not looked at.
- **Wasted time on:** other: harness page was already broken (missing script).
- **Faster next time:** ask which screen before auditing.
- **Perfect?** no: emoji header not rendered, contrast not measured, other views (Orchestrateur) share chips but were not checked.
- **Follow-up:** `npm run check` fails on `priority-ui-mini-editors-api-mount.js` (1738 lines), not from this task.
