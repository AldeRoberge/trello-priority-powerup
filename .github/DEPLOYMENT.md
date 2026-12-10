# Deployment (bluelist.io)
Every push to `main` runs `.github/workflows/deploy.yml`: unit tests, then `scripts/build-site.js` copies the site into `dist/` and `wrangler deploy` publishes it as static assets on Cloudflare (`wrangler.jsonc`, Worker `bluelist`, custom domain `bluelist.io`).

## One-time setup
Run `setup-bluelist.bat` (or `npm run setup:bluelist`). It signs in to GitHub and Cloudflare, saves `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as repository secrets, adds the four zones, creates proxied placeholder DNS records and 301 redirects (`bluelist.cloud`, `.dev`, `.work` and `www.bluelist.io` to `https://bluelist.io`), then deploys once. Safe to run again.

## Runner
Deploys use a GitHub-hosted runner by default. For a private repository, `setup-bluelist.bat -Runner` installs a self-hosted Windows runner (via `github-self-hosted-runner-tools`) and sets the repository variable `DEPLOY_RUNNER` to `["self-hosted","windows"]`. `-Runner -Uninstall` removes it. The script refuses on a public repository.

## By hand
```ps1
npm run build:site
npx wrangler@4 deploy --dry-run
```
Re-run a deploy: Actions > Deploy to bluelist.io > Run workflow.

## Data Worker
`workers/trello-sheet-sync` (Sheets sync, `/work`, `/life`) is separate: `npm --prefix workers/trello-sheet-sync run deploy`. It reads the pages from `https://bluelist.io` (`WORK_ASSETS_ORIGIN`).
