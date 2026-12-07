// Router for https://alderoberge.com/work/* and /life/* (Worker routes next to /storage on the same zone).
//   /<app>/api/*   JSON API, Google sign-in and the session cookie (see api.js)
//   /<app>/sdk.js  the Trello SDK stand-in
//   /<app>/*.html  the Power-Up pages, served from GitHub Pages through this Worker with the Trello SDK
//                  script swapped for the stand-in; they need a session, everything else is public static
// Sign-in is the same as /storage: Google, only WORK_ALLOWED_EMAILS.
// /work reads the work board (TRELLO_BOARD_ID), /life the home board (LIFE_BOARD_ID). Each keeps its own
// Power-Up data and its own session cookie; only /work is wired to the Google Sheet sync.

import { NotAllowedError, WORK_APP, finishGoogleSignIn, isConfigured, publicOrigin, readSession, sessionCookie, startGoogleSignIn } from './auth.js';
import { allData, boot, changes, jsonResponse, proxyTrello, rpc } from './api.js';

const TRELLO_SDK = 'https://p.trellocdn.com/power-up.min.js';
const DEFAULT_ASSETS = 'https://alderoberge.github.io/trello-priority-powerup';
/** https://trello.com/b/oESYPwNf/home (the short link works wherever the REST API wants a board id). */
const DEFAULT_LIFE_BOARD = 'oESYPwNf';

const LIFE_APP = { name: 'life', prefix: '/life', cookie: 'life_session' };

const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Which app a path belongs to, or null. */
export function appOf(pathname) {
  for (const app of [WORK_APP, LIFE_APP]) if (pathname === app.prefix || pathname.startsWith(`${app.prefix}/`)) return app;
  return null;
}

/** The environment as seen by one app: its own board and its own store. */
export function scopedEnv(env, app) {
  if (app.name !== 'life') return { ...env, APP_NAME: 'work' };
  return { ...env, APP_NAME: 'life', TRELLO_BOARD_ID: env.LIFE_BOARD_ID || DEFAULT_LIFE_BOARD };
}

const FAVICON = '<link rel="icon" type="image/svg+xml" href="/work/assets/icon.svg">';

const GOOGLE_G = '<svg class="g" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';

export function signInPage(reason, app = WORK_APP) {
  const messages = {
    not_allowed: 'Ce compte Google n’a pas accès.',
    failed: 'La connexion a échoué. Réessayez.',
    unconfigured: 'La connexion Google n’est pas configurée.',
  };
  const title = app.name === 'life' ? 'Life' : 'Work';
  const icon = `<svg class="logo" aria-hidden="true" focusable="false" width="144" height="144" viewBox="0 0 144 144"><rect width="144" height="144" rx="32" fill="#161B22"/><path fill="#4DA3FF" d="M67 32C46 32 30 48 30 68c0 9 3.5 16 9 21-1 15 10 25 28 25z"/><path fill="#4DA3FF" d="M77 32c21 0 37 16 37 36 0 9-3.5 16-9 21 1 15-10 25-28 25z"/><g fill="none" stroke="#161B22" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M67 58H55c-5 0-9-4-9-9"/><path d="M67 84H52c-5 0-8-3-8-8"/><path d="M77 58h12c5 0 9-4 9-9"/><path d="M77 84h15c5 0 8-3 8-8"/></g></svg>`;
  const note = reason && messages[reason] ? `<p class="n" role="alert">${escapeHtml(messages[reason])}</p>` : '';
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><title>${title}</title>${FAVICON.replace('/work/', `${app.prefix}/`)}
<style>
*{box-sizing:border-box}html,body{height:100%;margin:0}
body{display:grid;place-items:center;padding:24px;color:#dee4ea;font:15px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased;
background:radial-gradient(900px 520px at 50% -10%,rgba(77,163,255,.16),transparent 65%),radial-gradient(700px 420px at 50% 115%,rgba(224,138,79,.10),transparent 60%),#16191d}
main{width:100%;max-width:360px;padding:40px 32px 32px;text-align:center;border-radius:20px;background:rgba(34,39,44,.82);border:1px solid rgba(255,255,255,.07);
box-shadow:0 1px 0 rgba(255,255,255,.04) inset,0 24px 60px -12px rgba(0,0,0,.55);backdrop-filter:blur(8px);animation:in .35s ease-out both}
.logo{display:block;width:64px;height:64px;margin:0 auto 20px;border-radius:16px;box-shadow:0 8px 24px -6px rgba(77,163,255,.35)}
h1{font-size:26px;font-weight:650;letter-spacing:-.02em;margin:0 0 28px;color:#f1f4f7}
.n{display:flex;align-items:center;gap:8px;margin:-8px 0 20px;padding:10px 12px;border-radius:10px;background:rgba(248,113,104,.1);border:1px solid rgba(248,113,104,.28);color:#ffb4ad;font-size:14px;text-align:left}
.n::before{content:"!";flex:none;display:grid;place-items:center;width:18px;height:18px;border-radius:50%;background:#f87168;color:#16191d;font-weight:700;font-size:12px}
a.btn{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;height:46px;padding:0 18px;border-radius:12px;background:#fff;color:#1f1f1f;font-weight:600;font-size:15px;text-decoration:none;
border:1px solid #fff;transition:background-color .15s,box-shadow .15s}
a.btn:hover{background:#eef1f4;box-shadow:0 6px 18px -6px rgba(0,0,0,.6)}
a.btn:active{background:#e1e5ea}
a.btn:focus-visible{outline:none;box-shadow:0 0 0 3px #16191d,0 0 0 5px #e08a4f}
.g{width:20px;height:20px;flex:none}
@keyframes in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){main{animation:none}a.btn{transition:none}}
@media (max-width:420px){main{padding:32px 22px 24px;border-radius:16px}}
</style></head><body><main>${icon}<h1>${title}</h1>${note}<a class="btn" href="${app.prefix}/api/auth/google">${GOOGLE_G}<span>Se connecter avec Google</span></a></main></body></html>`;
}

function redirect(location, status = 302) {
  return new Response(null, { status, headers: { location, 'cache-control': 'no-store' } });
}

/** A write must come from this very site: the Origin header names the host the request was sent to. */
function sameOrigin(request) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get('host');
  } catch {
    return false;
  }
}

async function handleAuth(request, env, url, app) {
  const route = url.pathname.slice(`${app.prefix}/api/auth`.length);
  if (route === '/google') {
    if (!isConfigured(env)) return redirect(`${app.prefix}/?signin=unconfigured`);
    return redirect(await startGoogleSignIn(env, request.url, app));
  }
  if (route === '/google/callback') {
    try {
      const token = await finishGoogleSignIn(env, request.url, app);
      return new Response(null, { status: 302, headers: { location: `${app.prefix}/`, 'set-cookie': sessionCookie(token, request.url, undefined, app) } });
    } catch (err) {
      const reason = err instanceof NotAllowedError ? 'not_allowed' : 'failed';
      if (reason === 'failed') console.error(`${app.name} sign-in failed`, err);
      return redirect(`${app.prefix}/?signin=${reason}`);
    }
  }
  if (route === '/logout' && request.method === 'POST') {
    if (!sameOrigin(request) || !request.headers.get('origin')) return jsonResponse({ error: 'bad_origin' }, 403);
    return jsonResponse({ ok: true }, 200, { 'set-cookie': `${app.cookie}=; Path=${app.prefix}; HttpOnly; Max-Age=0` });
  }
  return jsonResponse({ error: 'not found' }, 404);
}

async function handleApi(request, env, ctx, url, worker, app) {
  const base = `${app.prefix}/api`;
  if (url.pathname === `${base}/health`) return jsonResponse({ ok: true, signInConfigured: isConfigured(env) });
  if (url.pathname.startsWith(`${base}/auth/`)) return handleAuth(request, env, url, app);

  const user = await readSession(request, env, app);
  if (!user) return jsonResponse({ error: 'unauthorized' }, 401);
  if (request.method !== 'GET' && request.method !== 'HEAD' && !sameOrigin(request)) return jsonResponse({ error: 'bad_origin' }, 403);

  try {
    if (url.pathname === `${base}/me`) return jsonResponse({ user });
    if (url.pathname === `${base}/boot`) return jsonResponse(await boot(env, user, publicOrigin(request, env)));
    if (url.pathname === `${base}/rpc` && request.method === 'POST') return jsonResponse(await rpc(env, request));
    if (url.pathname === `${base}/data`) return jsonResponse(await allData(env));
    if (url.pathname === `${base}/changes`) return jsonResponse(await changes(env, url.searchParams.get('since')));
    if (url.pathname.startsWith(`${base}/trello/`)) return await proxyTrello(env, request, url, `${base}/trello`);
    if (url.pathname.startsWith(`${base}/sheet/`) && app.name === 'work') {
      // Same endpoints as the Worker's own admin API; the session replaces the shared secret.
      const headers = new Headers({ 'x-sync-secret': env.SYNC_SECRET });
      const type = request.headers.get('content-type');
      if (type) headers.set('content-type', type);
      const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
      const inner = new Request(`${url.origin}/${url.pathname.slice(`${base}/sheet/`.length)}${url.search}`, {
        method: request.method,
        headers,
        body: hasBody ? await request.arrayBuffer() : undefined,
      });
      return await worker.fetch(inner, env, ctx);
    }
  } catch (err) {
    return jsonResponse({ error: String((err && err.message) || err) }, 500);
  }
  return jsonResponse({ error: 'not found' }, 404);
}

function assetsOrigin(env) {
  return String(env.WORK_ASSETS_ORIGIN || DEFAULT_ASSETS).replace(/\/+$/, '');
}

/** The page with the Trello SDK script replaced by the stand-in, and the signed-in identity injected before it. */
export function rewriteHtml(html, config, app = WORK_APP) {
  const inject = `<script>window.__WORK__=${JSON.stringify(config).replace(/</g, '\\u003c')};</script><script src="${app.prefix}/sdk.js"></script>`;
  const body = html.includes(TRELLO_SDK) ? html.split(`<script src="${TRELLO_SDK}"></script>`).join(inject) : html;
  return body.replace('</head>', `${FAVICON.replace('/work/', `${app.prefix}/`)}</head>`);
}

async function fetchAsset(env, path, request) {
  return fetch(`${assetsOrigin(env)}/${path}`, {
    method: 'GET',
    headers: { accept: request.headers.get('accept') || '*/*' },
    cf: { cacheEverything: true, cacheTtl: 60 },
  });
}

const htmlHeaders = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' };

async function handlePage(request, env, url, app) {
  let path = url.pathname.slice(`${app.prefix}/`.length);
  if (!path) {
    const user = await readSession(request, env, app);
    if (!user) return new Response(signInPage(url.searchParams.get('signin'), app), { status: 401, headers: htmlHeaders });
    return redirect(`${app.prefix}/dashboard`);
  }
  if (path.includes('..')) return new Response('bad path', { status: 400 });
  // The address never shows .html: /work/docs.html moves to /work/docs (the query and hash are kept)
  if (path.endsWith('.html')) return redirect(`${app.prefix}/${path.slice(0, -'.html'.length)}${url.search}`, 301);

  if (path === 'sdk.js') path = 'components/work/work-sdk.js';
  // A page is one plain word (/work/docs); the file is its .html (no dot, so assets and scripts stay as they are)
  if (/^[a-z][a-z0-9-]*$/.test(path)) path += '.html';
  const isHtml = path.endsWith('.html');
  let config = null;
  if (isHtml) {
    const user = await readSession(request, env, app);
    if (!user) return new Response(signInPage(undefined, app), { status: 401, headers: htmlHeaders });
    const info = await boot(env, user, publicOrigin(request, env));
    config = { board: info.board, member: info.member, user };
  }
  const res = await fetchAsset(env, path, request);
  if (!res.ok) return new Response('Not found', { status: res.status === 404 ? 404 : 502 });
  if (!isHtml) return new Response(res.body, { status: 200, headers: { 'content-type': res.headers.get('content-type') || 'application/octet-stream', 'cache-control': path.endsWith('work-sdk.js') ? 'no-cache' : url.searchParams.has('v') ? 'public, max-age=31536000, immutable' : 'public, max-age=60' } });
  return new Response(rewriteHtml(await res.text(), config, app), { status: 200, headers: htmlHeaders });
}

export async function handleWork(request, env, ctx, worker) {
  const url = new URL(request.url);
  const app = appOf(url.pathname);
  if (!app) return new Response('Not found', { status: 404 });
  if (url.pathname === app.prefix) return redirect(`${app.prefix}/`, 301);
  if (!env.WORK_STORE) return jsonResponse({ error: 'WORK_STORE binding is missing' }, 500);
  const scoped = scopedEnv(env, app);
  if (url.pathname.startsWith(`${app.prefix}/api/`)) return handleApi(request, scoped, ctx, url, worker, app);
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 });
  return handlePage(request, scoped, url, app);
}
