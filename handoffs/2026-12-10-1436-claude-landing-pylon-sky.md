# Landing page: Pylon sky
- **Agent:** claude (Fable 5.2, prototypes by six Haiku agents)
- **Asked at:** 2026-12-10 14:10 (local)
- **Finished at:** 2026-12-10 15:00

## Asked
A good landing page in the Frutiger Aero style (grass, blue sky, electricity, connectivity, towers, satellites, mindmaps), no pixel art. Test many ideas with Haiku agents, then the owner picks. Pick: "Pylon sky".

## Plan
- [x] six prototypes in `tmp/landing-ideas/` plus a gallery
- [x] owner picks one (2, Pylon sky)
- [x] move it into `components/landing/`, keep the FR/EN toggle
- [x] phone layout: pylon no longer runs behind the title
- [x] "keep going": taller grass band that sways (top layer), 30 fps cap, softer mindmap pulses, live site checked
- [x] changelog line
- [x] checks pass; committed; on `main`

## Decisions
- 2D canvas layers instead of the WebGL shader: static sky and structures are drawn once per resize, only clouds, bokeh, satellite and pulses animate.
- Portrait screens use a nearly upright pylon at the left edge so the centred title stays readable.
- The intro story (captions, replay button) is gone: the page shows its content at once.

## Files touched
- `index.html`
- `components/landing/landing-story.css`
- `components/landing/landing-scene.js` (new), `components/landing/landing-pylon.js` (new)
- `components/landing/landing-shader.js`, `components/landing/landing-story.js` (removed)
## Changelog line
- La page d’accueil de bluelist.io montre maintenant un grand ciel bleu avec un pylône, des lignes électriques lumineuses, une tour cellulaire et un satellite.

## Retro
- **Duration:** about 50 minutes.
- **Verified how:** renders in the browser pane at 1440x900 and 375x812, console clean.
- **Wasted time on:** nothing.
- **Faster next time:** give prototype agents the real page skeleton so the winner drops in without rework.
- **Perfect?** no: dark mode not applicable; low-end device frame rate not measured.
- **Follow-up:** none.
