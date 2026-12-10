/* Scene "metro": a flat transit map. The route is two coloured lines with stations; each station carries
   a small live icon (3D tower, hub, satellites), and the sea line runs through a strip of water. */
(function () {
  'use strict';
  var J = window.Journey, TAU = J.TAU;
  var NAMES = {
    fr: ['Téléphone', 'Tour', 'Centre', 'Satellite 1', 'Satellite 2', 'Satellite 3', 'Satellite 4', 'Planète'],
    en: ['Phone', 'Tower', 'Hub', 'Satellite 1', 'Satellite 2', 'Satellite 3', 'Satellite 4', 'Planet']
  };

  // Horizontal then 45 degree run between two stations, like a transit map
  function elbow(a, b) {
    var dx = b.x - a.x, dy = b.y - a.y, sx = dx < 0 ? -1 : 1, sy = dy < 0 ? -1 : 1, m;
    if (Math.abs(dx) >= Math.abs(dy)) m = { x: a.x + sx * (Math.abs(dx) - Math.abs(dy)), y: a.y };
    else m = { x: a.x, y: a.y + sy * (Math.abs(dy) - Math.abs(dx)) };
    var out = [], i, n = 12;
    [[a, m], [m, b]].forEach(function (s, si) { for (i = si ? 1 : 0; i <= n; i++) out.push({ x: J.lerp(s[0].x, s[1].x, i / n), y: J.lerp(s[0].y, s[1].y, i / n) }); });
    return out;
  }

  function build(W, H, T) {
    var L = J.baseL(W, H), k = L.k, P = W < H * 0.9, i;
    function f(x, y) { return { x: x * W, y: y * H }; }
    var ph = P ? f(0.1, 0.8) : f(0.07, 0.74), tw = P ? f(0.28, 0.8) : f(0.18, 0.74), hb = P ? f(0.46, 0.8) : f(0.31, 0.74);
    var sk = P ? [f(0.46, 0.66), f(0.7, 0.66), f(0.7, 0.54), f(0.86, 0.54)] : [f(0.44, 0.6), f(0.57, 0.6), f(0.69, 0.48), f(0.8, 0.48)];
    var sea = P ? [f(0.55, 0.9), f(0.7, 0.9), f(0.84, 0.9), f(0.92, 0.9)] : [f(0.4, 0.88), f(0.54, 0.88), f(0.68, 0.88), f(0.8, 0.88)];
    L.planet = { x: W * (P ? 0.84 : 0.91), y: H * (P ? 0.44 : 0.47), r: (P ? 0.1 * W : 0.085 * L.m) * (T.planetR || 1) };
    L.water = H * (P ? 0.855 : 0.8);
    L.hz = L.water; L.stat = [ph, tw, hb].concat(sk, [L.planet]);
    L.seaSt = [hb].concat(sea);
    L.phone = J.phoneObj(ph.x, ph.y + 14 * k * 0.8, 26 * k * 0.8, 50 * k * 0.8, k * 0.8);
    var th = H * 0.15; L.tower = { x: tw.x, y: tw.y + 4, h: th, w0: 14 * k, w1: 3 * k, n: 10, yaw: 0.4, spin: 0.1, arms: [], cell: true };
    L.hub = J.hubObj(hb.x, hb.y + 12 * k, 58 * k, 64 * k, k * 0.6);
    L.sats = sk.map(function (s, n) { return { x: s.x, y: s.y, tilt: n % 2 ? 0.3 : -0.3, s: 0.8 }; });
    L.platform = { x: sea[3].x, y: L.water, node: sea[3] };
    var tip = { x: tw.x, y: tw.y - th };
    var g = [J.bow(L.phone.top, tip, 0, 2), elbow(tip, L.hub.node)];
    g[0] = elbow(L.phone.top, tip);
    var skyH = [g[0], g[1], elbow(L.hub.node, sk[0])];
    for (i = 0; i < 3; i++) skyH.push(elbow(sk[i], sk[i + 1]));
    J.planetPts(L, sk[3]); L.planet.inP = { x: L.planet.x - L.planet.r, y: L.planet.y }; L.planet.outP = { x: L.planet.x, y: L.planet.y + L.planet.r };
    skyH.push(elbow(sk[3], L.planet.inP));
    var seaH = [g[0], g[1], elbow(L.hub.node, sea[0]), elbow(sea[0], sea[1]), elbow(sea[1], sea[2]), elbow(sea[2], sea[3]), elbow(sea[3], L.planet.outP)];
    L.reps = [sea[0], sea[1], sea[2]].map(function (p) { p.top = L.water; return p; });
    L.repEnd = { x: sea[3].x, y: sea[3].y, top: L.water };
    L.floorPts = J.join([elbow(sea[0], sea[1]), elbow(sea[1], sea[2]), elbow(sea[2], sea[3])]).map(function (p) { p.top = L.water; return p; });
    L.cable = J.join(seaH.slice(2, 6)); L.cableP = J.makePath(L.cable);
    L.sky = J.route(skyH, [tip]); L.sea = J.route(seaH, [tip]);
    L.apex = tip;
    return L;
  }

  function paint(ctx, W, H, L, T) {
    var i, x, y;
    ctx.fillStyle = J.vgrad(ctx, 0, H, T.board); ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    for (x = 18; x < W; x += 36) for (y = 18; y < H; y += 36) ctx.fillRect(x, y, 2, 2);
    var wg = J.vgrad(ctx, L.water, H, ['rgba(47,216,255,0.22)', 'rgba(47,216,255,0.04)']);
    ctx.fillStyle = wg; ctx.fillRect(0, L.water, W, H - L.water);
  }

  function line(ctx, pts, col, w) {
    ctx.beginPath(); pts.forEach(function (p, i) { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); });
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  }

  function render(ctx, S, t, B, list) {
    var L = S.L, T = S.T, en = S.en, M = T.metro, k = L.k, bp = Math.floor(B) + J.ease(B % 1), i, lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
    ctx.drawImage(S.bg, 0, 0, L.W, L.H);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, L.water);
    for (i = 0; i <= L.W; i += 12) ctx.lineTo(i, L.water + Math.sin(i * 0.03 + t * 1.6) * 2.5 * k);
    ctx.stroke();
    [[L.sky.hops, M.sky, 0], [L.sea.hops, M.sea, 2]].forEach(function (r) {
      for (i = r[2]; i < 7; i++) { if (r[2] === 0 && i === 1 && false) continue; line(ctx, r[0][i], 'rgba(5,8,20,0.95)', 15 * k); }
      for (i = r[2]; i < 7; i++) line(ctx, r[0][i], r[1], 9 * k);
    });
    line(ctx, L.sky.hops[0], M.hub, 9 * k); line(ctx, L.sky.hops[1], M.hub, 9 * k);
    for (i = 0; i < 7; i++) { line(ctx, L.sky.hops[i], 'rgba(255,255,255,0.35)', 2 * k); }
    J.drawPlanet(ctx, S, bp, t, en.sky[7], en.sea[7]);
    L.sats.forEach(function (s, n) { J.drawSat(ctx, S, s, n, en.sky[3 + n], t, bp); });
    J.withK(S, k * 0.8, function () { J.drawPhone(ctx, S, bp, en.n[0], t); });
    J.drawPylon(ctx, L.tower, S, bp, en.n[1], t);
    J.withK(S, k * 0.6, function () { J.drawHub(ctx, S, bp, en.n[2], t); });
    J.withK(S, k * 0.8, function () { J.drawPlatform(ctx, S, bp, en.sea[6], t); });
    L.seaSt.slice(1, 4).forEach(function (p, n) {
      var e = en.sea[3 + n]; ctx.fillStyle = 'rgba(' + T.line + ',0.95)'; J.rr(ctx, p.x - 11 * k, p.y - 7 * k, 22 * k, 14 * k, 6 * k); ctx.fill();
      ctx.globalCompositeOperation = 'lighter'; J.glow(ctx, p.x, p.y, (16 + 36 * e) * k, [[0, J.irid(T, n * 0.2 + t * 0.1, 0.3 + 0.6 * e)], [1, J.irid(T, 0.5, 0)]]); ctx.globalCompositeOperation = 'source-over';
    });
    // Station rings and names
    ctx.font = '500 ' + Math.round(11 * Math.max(1, k)) + 'px Lexend, sans-serif'; ctx.textAlign = 'center';
    var spots = [L.stat[0], L.stat[1], L.stat[2], L.stat[3], L.stat[4], L.stat[5], L.stat[6], { x: L.planet.x, y: L.planet.y + L.planet.r + 24 * k }];
    spots.forEach(function (p, n) {
      var e = en.n[n] > 0 ? en.n[n] : Math.max(en.sky[n], en.sea[n]);
      if (n < 7) { ctx.beginPath(); ctx.arc(p.x, p.y, 8 * k, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3 * k; ctx.strokeStyle = 'rgba(5,8,20,1)'; ctx.stroke();
        ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = J.irid(T, n * 0.1 + t * 0.1, 0.4 + 0.6 * e); ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.arc(p.x, p.y, (12 + 10 * e) * k, 0, TAU); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
      ctx.fillStyle = 'rgba(235,242,255,0.8)'; ctx.fillText(NAMES[lang][n], p.x, p.y + (n < 7 ? 28 * k : 0));
    });
    J.drawTop(ctx, S, t, list);
    J.vignette(ctx, L.W, L.H, T.vig);
  }

  J.scenes.metro = { build: build, paint: paint, render: render };
})();
