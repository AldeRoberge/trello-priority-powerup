/* Scene "globe": a little planet. The towers stand on the curved horizon, satellites ride orbit shells,
   and the sea cable arcs just under the ocean surface of the planet itself. */
(function () {
  'use strict';
  var J = window.Journey, TAU = J.TAU;

  function build(W, H, T) {
    var L = J.baseL(W, H), k = L.k, C = { x: W * 0.55, y: H * 1.52 }, R = H * 0.95;
    L.C = C; L.R = R;
    function pol(th, rho, hh) { var r = R * rho + (hh || 0); return { x: C.x + Math.sin(th) * r, y: C.y - Math.cos(th) * r }; }
    function arc(a, b, rho, n) { var o = [], i; for (i = 0; i <= n; i++) o.push(pol(J.lerp(a, b, i / n), rho)); return o; }
    L.pol = pol;
    L.surf = function (p) { return C.y - Math.sqrt(Math.max(0, R * R - (p.x - C.x) * (p.x - C.x))); };
    var th = H * 0.2, hubH = 104 * k;
    L.ang = { phone: -0.68, tower: -0.57, pyl: [-0.47, -0.38], hub: -0.26, plat: 0.5 };
    L.phone = { top: pol(L.ang.phone, 1, 14 * k + 50 * k) };
    L.towerH = th; L.pylH = th * 0.72; L.hubH = hubH;
    L.hub = { node: pol(L.ang.hub, 1, hubH * 0.55), roof: pol(L.ang.hub, 1, hubH + 26 * k) };
    L.pylons = L.ang.pyl.map(function (a) { return { th: a, h: L.pylH, w0: 17 * k, w1: 3.5 * k, n: 11, yaw: a * 5, spin: 0.09, arms: [[0.6, 34 * k], [0.8, 26 * k]], x: 0, y: 0 }; });
    L.tower = { th: L.ang.tower, h: th, w0: 24 * k, w1: 4 * k, n: 14, yaw: 0.4, spin: 0.1, arms: [], cell: true, x: 0, y: 0 };

    L.planet = { x: W * 0.9, y: H * 0.2, r: 0.09 * L.m * (T.planetR || 1) };
    L.sats = [[-0.3, 1.2], [0.05, 1.32], [0.27, 1.38], [0.42, 1.34]].map(function (f, i) {
      var p = pol(f[0], f[1]); return { x: p.x, y: p.y, tilt: f[0] + (i % 2 ? 0.3 : -0.2), s: 1 };
    });
    J.planetPts(L, L.sats[3]);

    var apex = [pol(L.ang.tower, 1, th), pol(L.ang.pyl[0], 1, L.pylH), pol(L.ang.pyl[1], 1, L.pylH)];
    var g = J.groundHops(L, apex, pol(L.ang.hub - 0.06, 1, hubH * 0.92), 10 * k, -22 * k);
    var sky = [g[0], g[1], J.join([[L.hub.node, L.hub.roof], J.bow(L.hub.roof, L.sats[0], 22 * k, 24)])];
    for (var i = 0; i < 3; i++) sky.push(J.bow(L.sats[i], L.sats[i + 1], (i % 2 ? -1 : 1) * 16 * k, 24));
    sky.push(J.bow(L.sats[3], L.planet.inP, 12 * k, 20));

    var d = 0.955, ta = [0.04, 0.2, 0.36, 0.5];
    function top(p) { p.top = L.surf(p); return p; }
    L.reps = ta.slice(0, 3).map(function (a) { return top(pol(a, d)); });
    L.repEnd = top(pol(ta[3], d));
    var plat = pol(L.ang.plat, 1); L.platform = { x: plat.x, y: plat.y, node: pol(L.ang.plat, 1, 16 * k) };
    var sea = [g[0], g[1],
      J.join([[L.hub.node, pol(L.ang.hub, 1)], [pol(L.ang.hub, 1), pol(L.ang.hub, d)], arc(L.ang.hub, ta[0], d, 22)]),
      arc(ta[0], ta[1], d, 16), arc(ta[1], ta[2], d, 16),
      J.join([arc(ta[2], ta[3], d, 16), [pol(ta[3], d), pol(ta[3], 1), L.platform.node]]),
      J.bow(L.platform.node, L.planet.outP, 10 * k, 24)];
    L.floorPts = arc(ta[0], ta[3], d, 40).map(top);
    L.cable = J.join(sea.slice(2, 6));
    L.cableP = J.makePath(L.cable);
    L.sky = J.route(sky, apex); L.sea = J.route(sea, apex);
    return L;
  }

  function paint(ctx, W, H, L, T) {
    var C = L.C, R = L.R, G = T.globe, i, r = J.rng(8);
    J.paintSky(ctx, W, H, H, T, 41);
    ctx.strokeStyle = 'rgba(' + T.line + ',0.16)'; ctx.lineWidth = 1; ctx.setLineDash([6, 10]);
    [1.2, 1.32, 1.38, 1.45].forEach(function (rho) { ctx.beginPath(); ctx.arc(C.x, C.y, R * rho, 0, TAU); ctx.stroke(); });
    ctx.setLineDash([]);
    J.glow(ctx, C.x, C.y, R * 1.2, [[0, 'rgba(' + G.atm + ',0)'], [0.8, 'rgba(' + G.atm + ',0)'], [0.86, 'rgba(' + G.atm + ',0.5)'], [1, 'rgba(' + G.atm + ',0)']]);
    ctx.save(); ctx.beginPath(); ctx.arc(C.x, C.y, R, 0, TAU); ctx.clip();
    var g = ctx.createRadialGradient(C.x - R * 0.2, C.y - R * 1.1, R * 0.1, C.x, C.y, R * 1.05);
    g.addColorStop(0, G.sea[0]); g.addColorStop(0.3, G.sea[1]); g.addColorStop(1, G.sea[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // Land: a band hugging the surface on the left, with blobs reaching in
    var lg = ctx.createRadialGradient(C.x, C.y, R * 0.72, C.x, C.y, R);
    lg.addColorStop(0, G.land[2]); lg.addColorStop(0.6, G.land[1]); lg.addColorStop(1, G.land[0]);
    ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(C.x, C.y);
    for (i = 0; i <= 30; i++) { var a = J.lerp(-1.6, -0.1, i / 30), q = L.pol(a, 1.01); ctx.lineTo(q.x, q.y); }
    ctx.closePath(); ctx.fill();
    for (i = 0; i < 14; i++) {
      var ba = J.lerp(-1.5, -0.2, r()), bq = L.pol(ba, 0.8 + r() * 0.12); ctx.fillStyle = G.land[1]; ctx.globalAlpha = 0.7;
      ctx.beginPath(); ctx.arc(bq.x, bq.y, (0.03 + r() * 0.06) * R, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Shallow water band where the cable runs
    var wg = ctx.createRadialGradient(C.x, C.y, R * 0.9, C.x, C.y, R);
    wg.addColorStop(0, 'rgba(255,255,255,0)'); wg.addColorStop(1, 'rgba(160,250,255,0.4)');
    ctx.fillStyle = wg; ctx.beginPath(); ctx.moveTo(C.x, C.y);
    for (i = 0; i <= 20; i++) { var a2 = J.lerp(-0.06, 0.6, i / 20), q2 = L.pol(a2, 1.01); ctx.lineTo(q2.x, q2.y); }
    ctx.closePath(); ctx.fill();
    for (i = 0; i < 16; i++) {
      var ca = J.lerp(-1.4, 0.9, r()), cq = L.pol(ca, 0.9 + r() * 0.08);
      ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.ellipse(cq.x, cq.y, (0.05 + r() * 0.1) * R, 0.008 * R, ca, 0, TAU); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(' + G.atm + ',0.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(C.x, C.y, R, 0, TAU); ctx.stroke();
  }

  function render(ctx, S, t, B, list) {
    var L = S.L, T = S.T, en = S.en, bp = Math.floor(B) + J.ease(B % 1), k = L.k, i, x;
    ctx.drawImage(S.bg, 0, 0, L.W, L.H);
    J.drawPlanet(ctx, S, bp, t, en.sky[7], en.sea[7]);
    J.drawLinks(ctx, S, t);
    L.sats.forEach(function (s, n) { J.drawSat(ctx, S, s, n, en.sky[3 + n], t, bp); });
    // Ocean surface shimmer and the cable beneath it
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6; ctx.beginPath();
    for (i = 0; i <= 60; i++) { var a = J.lerp(-0.06, 0.55, i / 60), q = L.pol(a, 1 + Math.sin(a * 90 + t * 2) * 0.0025); if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); }
    ctx.stroke();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); L.cable.forEach(function (p, n) { if (n) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); });
    ctx.strokeStyle = 'rgba(4,10,26,0.88)'; ctx.lineWidth = 7.5 * k; ctx.stroke();
    ctx.strokeStyle = 'rgba(' + T.line + ',0.4)'; ctx.lineWidth = 2.6 * k; ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; ctx.setLineDash([2 * k, 14 * k]); ctx.lineDashOffset = -t * 50 * k;
    ctx.strokeStyle = J.irid(T, t * 0.1, 0.85); ctx.lineWidth = 2.4 * k; ctx.stroke(); ctx.setLineDash([]);
    ctx.globalCompositeOperation = 'source-over';
    L.reps.forEach(function (p, n) {
      var e = en.sea[3 + n];
      J.glow(ctx, p.x, p.y, (18 + 40 * e) * k, [[0, J.irid(T, t * 0.1 + n * 0.2, 0.25 + 0.6 * e)], [1, J.irid(T, 0.5, 0)]]);
      ctx.fillStyle = 'rgba(' + T.line + ',0.95)'; J.rr(ctx, p.x - 9 * k, p.y - 6 * k, 18 * k, 12 * k, 5 * k); ctx.fill();
    });
    // Structures stand on the surface, rotated to its normal
    var b = L.pol(L.ang.plat, 1);
    J.at(ctx, b.x, b.y, L.ang.plat, function () { J.tmp(S, 'platform', { x: 0, y: 0 }, k, function () { J.drawPlatform(ctx, S, bp, en.sea[6], t); }); });
    b = L.pol(L.ang.phone, 1);
    J.at(ctx, b.x, b.y, L.ang.phone, function () { J.tmp(S, 'phone', J.phoneObj(0, 0, 26 * k, 50 * k, k), k, function () { J.drawPhone(ctx, S, bp, en.n[0], t); }); });
    b = L.pol(L.tower.th, 1); J.at(ctx, b.x, b.y, L.tower.th, function () { J.drawPylon(ctx, L.tower, S, bp, en.n[1], t); });
    L.pylons.forEach(function (p, n) { var q = L.pol(p.th, 1); J.at(ctx, q.x, q.y, p.th, function () { J.drawPylon(ctx, p, S, bp, en.pyl[n], t); }); });
    b = L.pol(L.ang.hub, 1);
    J.at(ctx, b.x, b.y, L.ang.hub, function () { J.tmp(S, 'hub', J.hubObj(0, 0, 92 * k, L.hubH, k), k, function () { J.drawHub(ctx, S, bp, en.n[2], t); }); });
    J.drawTop(ctx, S, t, list);
    J.vignette(ctx, L.W, L.H, T.vig);
  }

  J.scenes.globe = { build: build, paint: paint, render: render };
})();
