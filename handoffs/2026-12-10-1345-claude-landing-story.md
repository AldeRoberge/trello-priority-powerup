# Animated landing page, config and connector pages
- **Agent:** claude (Fable 5.2)
- **Asked at:** 2026-12-10 13:45 (local)
- **Finished at:** 2026-12-10 14:40

## Asked
Move the current bluelist.io landing (install guide) to its own config page and make the root an animated 8 second pitch. First brief was 8-bit space ending photorealistic; mid-task the user dropped the pixel art and asked for Frutiger Aero: green grass and blue skies.

## Plan
- [x] `connector.html`: the Trello connector (old `index.html` scripts and `TrelloPowerUp.initialize`)
- [x] `config.html`: version card and install guide
- [x] `index.html`: story page; a framed load is handed to `connector.html`
- [x] Connector URL references, tests, e2e, docs, READMEs
- [x] changelog line
- [x] checks pass; committed; on `main`

## Decisions
- `index.html` redirects when framed, so the existing Trello connector URL (`/index.html`) keeps working with no admin change.
- One WebGL fragment shader draws sky, clouds, sun flare and grass; `uMix` goes from overcast dawn to clear day. DPR capped at 1, 30 fps, resolution drops when frames are late, frozen final frame on weak devices and reduced motion, CSS gradient without WebGL.
- Text is in the page as `data-lang` spans (same pattern as `brand/index.html`), French first, `?lang=en`.
- "Calendrier" is listed among the views at the user's request although the view does not exist yet.

## Files touched
- `index.html`, `connector.html`, `config.html`
- `components/landing/landing-shader.js`, `landing-story.js`, `landing-story.css`
- `components/shared/setup-guide.js`, `setup-i18n.js`, `scripts/setup*.{ps1,sh}`, `scripts/dev-server.js`
- `test/setup-guide.test.js`, `test/setup-i18n.test.js`, `e2e/fake-trello/board.*`, `e2e/specs/smoke.spec.js`
- `docs/trello-setup.md`, `README.md`, `README.en.md`, `.cursor/rules/architecture.mdc`

## Changelog line
- La page d’accueil de bluelist.io est maintenant une courte animation (ciel bleu, herbe verte) ; le guide d’installation est à bluelist.io/config.

## Retro
- **Duration:** 55 minutes.
- **Verified how:** `npm run check` (only the known baseline failure), `npm run test:unit` (2143 pass), smoke spec for connector and config (8 pass), browser pane: full story at 800x900, final frame at 375x812 and 1366x700, framed `/index.html` lands on `connector.html` with the Power-Up loaded.
- **Wasted time on:** ambiguous ask: the pixel-art version was built, then replaced.
- **Faster next time:** show one still of the art direction before building the whole timeline.
- **Perfect?** no: the hero and wave at phone width were checked by geometry only (the pane went to the background, which pauses the animation); reduced motion and no-WebGL paths were not exercised; French copy should be read by a native speaker.
- **Follow-up:** see `OPEN.md` (Calendar view, connector URL).
