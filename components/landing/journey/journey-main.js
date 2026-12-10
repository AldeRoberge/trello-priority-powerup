/* Journey scene, page controller: canvas, resize, frame loop, the 1..10 switcher kept in the URL (?v=3). */
(function () {
  'use strict';
  var J = window.Journey, themes = J.themes;
  var canvas = document.getElementById('journey'), ctx = canvas.getContext('2d');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var bar = document.getElementById('labDots'), label = document.getElementById('labName');
  var cur = 0, S = null, W = 0, H = 0, raf = 0, running = false, t0 = 0, last = 0, resizeRaf = 0, bgCv = document.createElement('canvas');

  function lang() { return document.documentElement.lang === 'en' ? 'en' : 'fr'; }

  function build() {
    var hero0 = document.querySelector('.bl-hero'); if (hero0) hero0.style.opacity = '';
    var T = themes[cur], dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
        var sc = J.scenes[T.scene] || J.scenes.panorama, L = sc.build(W, H, T);
    var bw = L.bgW || W, bd = L.bgDpr || dpr, bctx = bgCv.getContext('2d');
    bgCv.width = Math.round(bw * bd); bgCv.height = Math.round(H * bd);
    bctx.setTransform(bd, 0, 0, bd, 0, 0);
    sc.paint(bctx, bw, H, L, T);
    S = J.newState(L, T, bgCv, L.planet ? J.makePlanet(T, L.planet.r) : null); S.scene = sc; S.dt = 0.016;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var root = document.documentElement.style;
    root.setProperty('--btn-a', T.ui.a); root.setProperty('--btn-b', T.ui.b); root.setProperty('--btn-c', T.ui.c);
    root.setProperty('--sky-fallback', (T.sky || T.board)[0]);
    // Warm up bubbles and rain so the first frame is already alive
    var B0 = 9, tt;
    for (tt = 0; tt < 3; tt += 0.05) { var l0 = J.waves(S, B0 + tt * T.bpm / 60); J.step(S, 0.05, B0 + tt * T.bpm / 60, l0); }
    if (reduce.matches) frame(performance.now(), true);
  }

  function frame(now, once) {
    var T = S.T, t = (now - t0) / 1000, dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    var B = 9 + t * T.bpm / 60;
    var list = J.waves(S, B);
    J.step(S, dt, B, list);
    S.dt = dt; S.scene.render(ctx, S, t, B, list);
    if (!once && running) raf = requestAnimationFrame(frame);
  }
  function start() { if (running || reduce.matches || document.hidden) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  function setLabel() {
    var T = themes[cur];
    label.textContent = (cur + 1) + ' / ' + themes.length + ' · ' + T[lang()];
    Array.prototype.forEach.call(bar.children, function (b, i) { b.setAttribute('aria-pressed', String(i === cur)); });
  }
  function select(i, keepUrl) {
    cur = (i + themes.length) % themes.length;
    if (!keepUrl) { var u = new URL(window.location.href); u.searchParams.set('v', String(cur + 1)); history.replaceState(null, '', u); }
    t0 = performance.now(); setLabel(); build(); start();
  }

  themes.forEach(function (T, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'lab-dot'; b.textContent = String(i + 1);
    b.addEventListener('click', function () { select(i); });
    bar.appendChild(b);
  });
  document.querySelectorAll('[data-set-lang]').forEach(function (b) { b.addEventListener('click', function () { setTimeout(setLabel, 0); }); });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') select(cur + 1); else if (e.key === 'ArrowLeft') select(cur - 1);
    else if (/^[0-9]$/.test(e.key)) select(e.key === '0' ? 9 : +e.key - 1);
  });
  window.addEventListener('resize', function () { cancelAnimationFrame(resizeRaf); resizeRaf = requestAnimationFrame(build); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });

  var v = parseInt(new URLSearchParams(window.location.search).get('v'), 10);
  select(isNaN(v) ? 0 : v - 1, true);
})();
