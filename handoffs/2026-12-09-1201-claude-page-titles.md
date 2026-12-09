# Titres des pages au format App · Page
- **Agent:** claude (Haiku 5.5)
- **Asked at:** 2026-12-09 12:01 (local)
- **Finished at:** 2026-12-09 (see PR)

## Asked
Standardiser le titre de chaque page : « Trello Cerveau · Page » (nom de l'app, point médian, puis la page). Accueil : nom de l'app seul. Page /brand : « Trello Cerveau · Marque » ou « · Brand » selon la langue.

## Plan
- [x] helper unique `Brand.pageTitle` / `applyDocumentTitle(doc, page)` dans `components/shared/brand.js`
- [x] balises `<title>` statiques des pages HTML
- [x] `document.title` dynamiques (card-open, popup, welcome, auth-return, outlook-auth, brand)
- [x] tests `test/brand.test.js`
- [x] ligne de changelog (fr)
- [ ] checks, commit, PR (pas de merge)

## Decisions
- Pages de test et bacs à sable (`sandbox/`, `e2e/`) et le Worker Work/Life laissés tels quels (non produits).
- Suffixe « mis à jour il y a … » de `index.html` et de la fenêtre carte conservé (fonction de version, testée).

## Files touched
- `components/shared/brand.js`, `test/brand.test.js`, `CHANGELOG.md`
- pages HTML listées dans la PR

## Changelog line
Titres des pages uniformisés : « Trello Cerveau · Page » (le nom de l'app d'abord), pour reconnaître chaque onglet dans le navigateur.
