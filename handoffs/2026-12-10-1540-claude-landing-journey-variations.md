# Landing: 10 "journey" variations
- **Agent:** claude (Sonnet 5.5)
- **Asked at:** 2026-12-10 15:20 (local)

## Asked
10 rich variations of the landing page: iridescent electricity pulsing through 3D pylons, rhythmic. Concept: phone, cell tower, hub, satellite, satellite... until another (solarpunk) planet; also follow the data through the undersea cable with water bubbles.

## Plan
- [x] shared engine in `components/landing/journey/` (3D pylons, packets, bubbles, planet)
- [x] 10 themes in `journey-themes.js`
- [x] page `landing-lab.html?v=1..10` with switcher (dots, arrow keys, 0-9), FR/EN kept
- [x] looked at all 10 at 800x600 and variation 2 at 375x812, console clean
- [ ] owner picks one, then it replaces `index.html`

## Redo (owner said the first 10 were "just color variants")
The first pass was one layout with 10 palettes. Rebuilt as 10 compositions (`J.scenes[id]` in `journey-scene-*.js`): panorama, corridor (perspective avenue), globe, metro map, pylon equalizer, follow cam (camera rides the packet), orrery (tilted rings), giant foreground pylon, mirror lake, isometric diorama. Checked all 10 at 800x600 and 6 at 375x812; console clean.

## Decisions
- One packet per beat, one hop per beat; sky route and sea route alternate. Tempo is each theme's bpm.
- Iridescence is a hue range that slides over time and along the trail (`hue`, `range`, `hs` per theme).
- `index.html` (Pylon sky) is untouched; the lab is a separate page, noindex.

## Files touched
- `landing-lab.html`, `components/landing/journey/*` (7 JS, 1 CSS)
- `CHANGELOG.md`

## Changelog line
- Page d’essai bluelist.io/landing-lab : 10 variantes animées (cellulaire, tour, satellites, planète solarpunk, câble sous-marin avec bulles).

## Retro
- **Duration:** about 40 minutes.
- **Verified how:** browser pane, all 10 themes at 800x600, one at phone width, no console errors.
- **Wasted time on:** nothing.
- **Faster next time:** n/a.
- **Perfect?** no: frame rate on a low-end phone not measured; portrait satellite chain is cramped; `npm run check` fails on an unrelated file (`priority-ui-mini-editors-api-mount.js` 1738 lines).
- **Follow-up:** pick a variation, promote it to `index.html`, delete the rest.
