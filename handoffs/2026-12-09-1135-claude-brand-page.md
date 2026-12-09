# Brand page (/brand)
- **Agent:** claude (Haiku 5.5)
- **Asked at:** 2026-12-09 11:35 (local)
- **Finished at:** 2026-12-09 11:50

## Asked
Add a /brand page showing the project's real logo, colours and typeface, modelled on assembly-point's brand page. PR on branch `add-brand-page`, not merged.

## Plan
- [x] read the repo rules, template page and existing logo, colours, font
- [x] brand/index.html (logo on night and white, downloads, swatches, typeface, FR/EN)
- [x] changelog line (fr)
- [x] npm run check, npm run test:unit
- [x] commit, push, open PR (not merged)

## Decisions
- Logo: assets/icon.svg (the Cerveau mark, it has its own dark tile). No separate wordmark file exists, so none was invented.
- Colours from icon.svg (#161B22, #4DA3FF) plus the product surface tokens (#FFFFFF, #F7F6F3, #1A1917) from priority-ui.css.
- Typeface: Lexend, the font the product's trello-polish.css sets.
- Language: `?lang=en` toggle, French by default, like the rest of the app.

## Files touched
- `brand/index.html`
- `CHANGELOG.md`
- `handoffs/2026-12-09-1135-claude-brand-page.md`

## Changelog line
- Nouvelle page /brand : logo sur fond nuit et sur blanc, téléchargements SVG et PNG, couleurs avec codes hex et rgb, police Lexend, en français ou en anglais.
