/* Scene "orrery": a tilted tabletop of orbit rings. The pylons form a spoke into a central hub,
   satellites hover on rising rings, and the sea cable circles the ocean ring. */
(function () {
  'use strict';
  var J = window.Journey, TAU = J.TAU, RY = 0.33;

  function build(W, H, T) {
    var L = J.baseL(W, H), k = L.k, P = W < H * 0.9, A = W * (P ? 0.44 : 0.3), i;
    var C = { x: W * (P ? 0.5 : 0.6), y: H * (P ? 0.64 : 0.62) };
    L.C = C; L.A = A;
    function pt(a, th, el) { return { x: C.x + a * Math.cos(th), y: C.y + a * RY * Math.sin(th) - (el || 0) }; }
    L.pt = pt;
    var PI = Math.PI, th = H * (P ? 0.16 : 0.2);
    var ph = pt(A * 1.0, PI), tw = pt(A * 0.74, PI), p1 = pt(A * 0.5, PI), p2 = pt(A * 0.3, PI);
    L.phone = J.phoneObj(ph.x, ph.y, 26 * k, 50 * k, k);
    L.tower = { x: tw.x, y: tw.y, h: th, w0: 22 * k, w1: 4 * k, n: 14, yaw: 0.4, spin: 0.1, arms: [], cell: true };
    L.pylons = [p1, p2].map(function (q, n) { return { x: q.x, y: q.y, h: th * 0.7, w0: 16 * k, w1: 3.4 * k, n: 11, yaw: 0.7 + n, spin: n ? -0.09 : 0.09, arms: [[0.6, 30 * k], [0.8, 24 * k]] }; });
    L.hub = J.hubObj(C.x, C.y + 14 * k, 92 * k, 104 * k, k);
    L.planet = { x: W * (P ? 0.78 : 0.9), y: H * (P ? 0.44 : 0.21), r: (P ? 0.15 * W : 0.09 * L.m) * (T.planetR || 1) };
    var SP = [[0.28, -1.75, 80], [0.52, -1.05, 100], [0.76, -0.5, 110], [1.0, -0.12, 100]];
    L.sats = SP.map(function (f, n) { var q = pt(A * f[0], f[1], f[2] * k); q.ground = pt(A * f[0], f[1]); q.tilt = n % 2 ? 0.3 : -0.3; q.s = 1; return q; });
    J.planetPts(L, L.sats[3]);
    var apex = [L.tower].concat(L.pylons).map(function (q) { return { x: q.x, y: q.y - q.h }; });
    var g = J.groundHops(L, apex, { x: L.hub.x - L.hub.w / 2, y: L.hub.y - L.hub.h * 0.92 }, 10 * k, -22 * k);
    var sky = [g[0], g[1], J.join([[L.hub.node, L.hub.roof], J.bow(L.hub.roof, L.sats[0], 20 * k, 24)])];
    for (i = 0; i < 3; i++) sky.push(J.bow(L.sats[i], L.sats[i + 1], (i % 2 ? -1 : 1) * 16 * k, 24));
    sky.push(J.bow(L.sats[3], L.planet.inP, 12 * k, 20));

    var oa = A * 0.88, ths = [1.9, 1.35, 0.8, 0.25];
    function arc(a, b, n) { var o = []; for (var j = 0; j <= n; j++) o.push(pt(oa, J.lerp(a, b, j / n))); return o; }
    function top(p) { p.top = p.y - 30 * k; return p; }
    L.reps = ths.slice(0, 3).map(function (a) { return top(pt(oa, a)); });
    L.repEnd = top(pt(oa, ths[3]));
    L.platform = { x: L.repEnd.x, y: L.repEnd.y, node: { x: L.repEnd.x, y: L.repEnd.y - 22 * k } };
    var out = [];
    for (i = 0; i <= 14; i++) out.push({ x: J.lerp(C.x, L.reps[0].x, i / 14), y: J.lerp(C.y, L.reps[0].y, i / 14) });
    var sea = [g[0], g[1], J.join([[L.hub.node, { x: C.x, y: C.y }], out]), arc(ths[0], ths[1], 16), arc(ths[1], ths[2], 16),
      J.join([arc(ths[2], ths[3], 16), [L.platform.node]]), J.bow(L.platform.node, L.planet.outP, 10 * k, 24)];
    L.floorPts = arc(ths[0], ths[3], 40).map(top);
    L.cable = J.join(sea.slice(2, 6)); L.cableP = J.makePath(L.cable);
    L.sky = J.route(sky, apex); L.sea = J.route(sea, apex);
    L.surf = function (p) { return p.y - 30 * k; };
    L.hz = C.y;
    return L;
  }

  function ell(ctx, cx, cy, a) { ctx.beginPath(); ctx.ellipse(cx, cy, a, a * RY, 0, 0, TAU); }

  function paint(ctx, W, H, L, T) {
    var C = L.C, A = L.A, i;
    J.paintSky(ctx, W, H, H, T, 61);
    var pg = ctx.createRadialGradient(C.x, C.y, 0, C.x, C.y, A * 1.1);
    pg.addColorStop(0, 'rgba(70,90,220,0.5)'); pg.addColorStop(1, 'rgba(20,30,100,0.12)');
    ctx.fillStyle = pg; ell(ctx, C.x, C.y, A * 1.1); ctx.fill();
    ctx.fillStyle = 'rgba(80,230,255,0.18)'; ell(ctx, C.x, C.y, A * 0.94); ctx.fill();
    ctx.fillStyle = 'rgba(14,20,70,0.95)'; ell(ctx, C.x, C.y, A * 0.82); ctx.fill();
    ctx.fillStyle = 'rgba(110,230,120,0.16)'; ctx.beginPath(); ctx.moveTo(C.x, C.y); ctx.ellipse(C.x, C.y, A * 1.08, A * 1.08 * RY, 0, Math.PI - 0.45, Math.PI + 0.45); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(' + T.line + ',0.35)'; ctx.lineWidth = 1.2; ctx.setLineDash([5, 8]);
    [0.28, 0.52, 0.76, 1.0, 1.08].forEach(function (f) { ell(ctx, C.x, C.y, A * f); ctx.stroke(); });
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(120,240,255,0.55)'; ctx.lineWidth = 1.4; ell(ctx, C.x, C.y, A * 0.94); ctx.stroke(); ell(ctx, C.x, C.y, A * 0.82); ctx.stroke();
    ctx.strokeStyle = 'rgba(' + T.line + ',0.08)'; ctx.beginPath();
    for (i = 0; i < 12; i++) { var a = i * TAU / 12; ctx.moveTo(C.x, C.y); ctx.lineTo(C.x + Math.cos(a) * A * 1.08, C.y + Math.sin(a) * A * 1.08 * RY); }
    ctx.stroke();
  }

  function render(ctx, S, t, B, list) {
    var L = S.L, T = S.T, en = S.en, k = L.k, bp = Math.floor(B) + J.ease(B % 1), items = [];
    ctx.drawImage(S.bg, 0, 0, L.W, L.H);
    J.drawPlanet(ctx, S, bp, t, en.sky[7], en.sea[7]);
    // Cable lies on the ocean ring
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); L.cable.forEach(function (p, n) { if (n) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); });
    ctx.strokeStyle = 'rgba(4,10,26,0.88)'; ctx.lineWidth = 7 * k; ctx.stroke(); ctx.strokeStyle = 'rgba(' + T.line + ',0.4)'; ctx.lineWidth = 2.4 * k; ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; ctx.setLineDash([2 * k, 14 * k]); ctx.lineDashOffset = -t * 50 * k;
    ctx.strokeStyle = J.irid(T, t * 0.1, 0.85); ctx.lineWidth = 2.2 * k; ctx.stroke(); ctx.setLineDash([]); ctx.globalCompositeOperation = 'source-over';
    L.reps.forEach(function (p, n) {
      var e = en.sea[3 + n];
      ctx.globalCompositeOperation = 'lighter'; J.glow(ctx, p.x, p.y, (16 + 36 * e) * k, [[0, J.irid(T, n * 0.2 + t * 0.1, 0.25 + 0.6 * e)], [1, J.irid(T, 0.5, 0)]]); ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(' + T.line + ',0.95)'; J.rr(ctx, p.x - 9 * k, p.y - 6 * k, 18 * k, 12 * k, 5 * k); ctx.fill();
    });
    J.drawLinks(ctx, S, t);
    L.sats.forEach(function (s, n) {
      items.push([s.ground.y, function () {
        ctx.fillStyle = 'rgba(0,0,20,0.35)'; ctx.beginPath(); ctx.ellipse(s.ground.x, s.ground.y, 16 * k, 5 * k, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(' + T.line + ',0.3)'; ctx.setLineDash([2, 5]); ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.ground.x, s.ground.y); ctx.stroke(); ctx.setLineDash([]);
        J.drawSat(ctx, S, s, n, en.sky[3 + n], t, bp);
      }]);
    });
    items.push([L.phone.y, function () { J.drawPhone(ctx, S, bp, en.n[0], t); }]);
    items.push([L.tower.y, function () { J.drawPylon(ctx, L.tower, S, bp, en.n[1], t); }]);
    L.pylons.forEach(function (p, n) { items.push([p.y, function () { J.drawPylon(ctx, p, S, bp, en.pyl[n], t); }]); });
    items.push([L.hub.y, function () { J.drawHub(ctx, S, bp, en.n[2], t); }]);
    items.push([L.platform.y, function () { J.drawPlatform(ctx, S, bp, en.sea[6], t); }]);
    items.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (it) { it[1](); });
    J.drawPhaseWires(ctx, S, bp, t);
    J.drawTop(ctx, S, t, list);
    J.vignette(ctx, L.W, L.H, T.vig);
  }

  J.scenes.orrery = { build: build, paint: paint, render: render };
})();
