# Priority editor shortcut

- **Task**: keyboard shortcut to open the priority editor on the hovered/selected card (Table, Gantt, Kanban, Mindmap) plus a discoverability hint.
- **Status**: done.
- **Key decisions**: plain `P` is already the quick urgency picker (LinearKeys), so the full editor is `Maj+P`. It goes through the shared `LinearKeys` (already attached in all four views), defaulting to `CardFields.open('priority')`. Hints are `title` tooltips in each view.
- **Files touched**: components/shared/linear-keys.js, components/{kanban/kanban-ui-smart,gantt/gantt-ui-subtask,table/table-ui-statut,mindmap/mindmap-ui-edge}.js, test/linear-keys.test.js, CHANGELOG.md.
- **Next steps**: none. Optionally check in a browser.
- **Open questions**: `npm run check` fails on priority-ui-mini-editors-api-mount.js (1738 lines > limit); this predates the change and was not touched.
