# Handoff: ARIA labels on priority badges

## Task
Priority badges get ARIA labels with urgency, impact, ease and tier, for screen readers.

## Status
Done. `npm run test:unit`: 2138 pass, 0 fail, 3 skipped. Not checked in a browser or with a screen reader.

## Key decisions
- Card badge (`.heat-badge`) already announced score and tier; add the three axes, same values as the "why" line under it.
- Tier in the label is the one shown on the badge (quadrant name with Eisenhower).
- Assistant priority badge: add a label using the same words as its chips (it has no score).
- Trello card-front badges are plain text handed to Trello: no ARIA possible there.

## Files touched
- `components/priority/priority-ui-score-help.js` (`formatPriorityAriaLabel`)
- `components/priority/priority-ui-variant-mount.js`
- `components/priority/priority-ui-mini-editors-api-mini-editors-gantt-popovers.js` (`format.priorityAriaLabel`)
- `components/agent/agent-blocks.js`
- `test/priority-score-breakdown.test.js`, `test/agent-blocks.test.js`
- `CHANGELOG.md`
- `handoffs/2026-12-01-priority-badge-aria.md`

## Next steps
None for this task.

## Open questions / blockers
`npm run check` fails on `priority-ui-mini-editors-api-mount.js` (1735 lines, baseline 1703). This task does not modify that file; it needs a split.
