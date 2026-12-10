/* Scene "corridor": one-point perspective. An avenue of 3D pylons runs from the phone at the horizon to a
   hub near the viewer; the sea cable dives under the water and runs back out to the far platform. */
(function () {
  'use strict';
  var J = window.Journey, TAU = J.TAU;
  function ez(s) { return Math.pow(s, 0.8); }

  function build(W, H, T) {
    var L = J.baseL(W, H), k = L.k, VP = { x: W * 0.5, y: H * 0.46 }, camH = H * 0.5, XS = W * 0.42, D = H * 0.075;
    L.VP = VP; L.camH = camH; L.XS = XS; L.hz = VP.y;
    function P3(X, Y, z) { var s = 1 / z; return { x: VP.x + X * XS * s, y: VP.y + (camH - Y) * s, s: s, top: VP.y + camH * s }; }
    function seg(a, b, n) { var o = [], i; for (i = 0; i <= n; i++) { var u = i / n; o.push(P3(J.lerp(a[0], b[0], u), J.lerp(a[1], b[1], u), J.lerp(a[2], b[2], u))); } return o; }
    L.P3 = P3;
    L.surf = function (p) { var s = (p.y - VP.y) / (camH + D); return VP.y + camH * s; };

    var p = P3(-0.95, 0, 4.4), e = ez(p.s);
    L.phone = J.phoneObj(p.x, p.y, 26 * k * e, 50 * k * e, k * e); L.phone.kk = k * e;
    p = P3(-1.15, 0, 3.4); e = ez(p.s);
    L.tower = { x: p.x, y: p.y, h: 0.6 * H * p.s, w0: 24 * k * e, w1: 4 * k * e, n: 14, yaw: 0.4, spin: 0.1, arms: [], cell: true, kk: k * e };
    [2.6, 2.05, 1.65].forEach(function (z, i) {
      var q = P3(-0.8, 0, z), ee = ez(q.s);
      L.pylons.push({ x: q.x, y: q.y, h: 0.5 * H * q.s, w0: 17 * k * ee, w1: 3.5 * k * ee, n: 11, yaw: 0.7 + i * 0.9, spin: i % 2 ? -0.09 : 0.09, arms: [[0.6, 34 * k * ee], [0.8, 26 * k * ee]], kk: k * ee });
    });
    p = P3(-0.95, 0, 1.25); e = ez(p.s);
    L.hub = J.hubObj(p.x, p.y, 92 * k * e, 104 * k * e, k * e); L.hub.kk = k * e;

    var P = W < H * 0.9;
    L.planet = { x: W * (P ? 0.78 : 0.83), y: H * (P ? 0.5 : 0.34), r: (P ? 0.17 * W : 0.15 * L.m) * (T.planetR || 1) };
    L.sats = (P ? [[0.3, 0.52, 1], [0.44, 0.47, 0.9], [0.58, 0.44, 0.8], [0.68, 0.46, 0.7]] : [[0.47, 0.36, 1.3], [0.56, 0.25, 1.1], [0.64, 0.16, 0.95], [0.7, 0.1, 0.85]]).map(function (f, i) {
      return { x: f[0] * W, y: f[1] * H, tilt: i % 2 ? 0.35 : -0.3, s: f[2] };
    });
    J.planetPts(L, L.sats[3]);

    var apex = [L.tower].concat(L.pylons).map(function (q) { return { x: q.x, y: q.y - q.h }; });
    var hubIn = { x: L.hub.x + L.hub.w / 2, y: L.hub.y - L.hub.h * 0.92 };
    var g = J.groundHops(L, apex, hubIn, 12 * k * e, -20 * k);
    var sky = [g[0], g[1], J.join([[L.hub.node, L.hub.roof], J.bow(L.hub.roof, L.sats[0], 24 * k, 24)])];
    for (var i = 0; i < 3; i++) sky.push(J.bow(L.sats[i], L.sats[i + 1], (i % 2 ? -1 : 1) * 18 * k, 24));
    sky.push(J.bow(L.sats[3], L.planet.inP, 14 * k, 20));

    var A = [-0.95, 0, 1.25], Bq = [-0.95, -D, 1.25], r1 = [0.1, -D, 1.2], r2 = [0.45, -D, 2.0], r3 = [0.75, -D, 3.4], rb = [0.95, -D, 6], rs = [0.95, 0, 6];
    var ps = P3(0.95, 0, 6), pe = ez(ps.s);
    L.platform = { x: ps.x, y: ps.y, node: { x: ps.x, y: ps.y - 16 * k * pe }, kk: k * pe };
    var sea = [g[0], g[1], J.join([[L.hub.node, P3.apply(null, A)], seg(A, Bq, 8), seg(Bq, r1, 18)]), seg(r1, r2, 16), seg(r2, r3, 16),
      J.join([seg(r3, rb, 16), seg(rb, rs, 8), [L.platform.node]]), J.bow(L.platform.node, L.planet.outP, 10 * k, 24)];
    L.reps = [P3.apply(null, r1), P3.apply(null, r2), P3.apply(null, r3)];
    L.repEnd = P3.apply(null, rb);
    L.floorPts = seg(r1, rb, 40);
    L.cable = J.join(sea.slice(2, 6));
    L.cableP = J.makePath(L.cable);
    L.sky = J.route(sky, apex); L.sea = J.route(sea, apex);
    return L;
  }

  function paint(ctx, W, H, L, T) {
    var VP = L.VP, camH = L.camH, XS = L.XS, r = J.rng(5), i, x;
    J.paintSky(ctx, W, H, VP.y, T, 31);
    ctx.fillStyle = T.hill; ctx.beginPath(); ctx.moveTo(0, VP.y);
    for (x = 0; x <= W; x += 16) ctx.lineTo(x, VP.y - (Math.sin(x * 0.005 + 2) * 0.5 + 0.5) * 0.05 * H - (Math.sin(x * 0.017) * 0.5 + 0.5) * 0.015 * H);
    ctx.lineTo(W, VP.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = J.vgrad(ctx, VP.y, H, T.seaCols); ctx.fillRect(0, VP.y, W, H - VP.y);
    ctx.strokeStyle = 'rgba(255,255,255,0.09)'; ctx.lineWidth = 1;
    for (i = 1; i < 60; i++) { var z = 1 + Math.pow(i / 12, 1.5), y = VP.y + camH / z; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    var zb = camH / (H - VP.y), cbx = VP.x - 0.5 * XS / zb;
    ctx.fillStyle = J.vgrad(ctx, VP.y, H, T.land);
    ctx.beginPath(); ctx.moveTo(0, VP.y); ctx.lineTo(VP.x, VP.y); ctx.lineTo(cbx, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = 'rgba(' + T.line + ',0.14)'; ctx.beginPath();
    for (i = -3; i <= 9; i++) { ctx.moveTo(VP.x, VP.y); ctx.lineTo(cbx * i / 5 - 80, H); }
    for (i = 1; i < 40; i++) { var zz = 1 + Math.pow(i / 9, 1.5), yy = VP.y + camH / zz; ctx.moveTo(0, yy); ctx.lineTo(VP.x, yy); }
    ctx.stroke(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(VP.x, VP.y); ctx.lineTo(cbx, H); ctx.stroke();
    var sg = ctx.createLinearGradient(L.planet.x - 80, 0, L.planet.x + 80, 0);
    sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(' + T.planet.atm + ',0.28)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg; ctx.fillRect(L.planet.x - 80, VP.y, 160, H - VP.y);
  }

  function render(ctx, S, t, B, list) {
    var L = S.L, T = S.T, en = S.en, bp = Math.floor(B) + J.ease(B % 1), VP = L.VP, i, k = L.k;
    ctx.drawImage(S.bg, 0, 0, L.W, L.H);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, L.W, VP.y + 1); ctx.clip();
    J.drawPlanet(ctx, S, bp, t, en.sky[7], en.sea[7]); ctx.restore();
    J.drawLinks(ctx, S, t);
    L.sats.forEach(function (s, n) { J.drawSat(ctx, S, s, n, en.sky[3 + n], t, bp); });
    ctx.lineCap = 'round'; ctx.setLineDash([60, 90]); ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.2;
    for (i = 0; i < 16; i++) {
      var z = 1 + ((i * 0.37 + t * 0.12) % 6), y = VP.y + L.camH / z, x0 = VP.x - 0.5 * L.XS / z;
      ctx.lineDashOffset = -t * 30 / z; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(L.W, y); ctx.stroke();
    }
    ctx.setLineDash([]);
    // Cable under the water: perspective width, data dots, repeaters
    var pts = L.cable;
    for (i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], w = 7.5 * k * ez(b.s || 0.8);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = 'rgba(4,10,26,0.88)'; ctx.lineWidth = w; ctx.stroke();
      ctx.strokeStyle = 'rgba(' + T.line + ',0.4)'; ctx.lineWidth = w * 0.35; ctx.stroke();
    }
    ctx.globalCompositeOperation = 'lighter';
    for (var d = (t * 50) % 36; d < L.cableP.total; d += 36) {
      var q = J.pointAt(L.cableP, d);
      J.glow(ctx, q.x, q.y, 4 * k * ez(q.s || 0.8) + 2, [[0, J.irid(T, d / 300 + t * 0.1, 0.9)], [1, J.irid(T, 0.5, 0)]]);
    }
    ctx.globalCompositeOperation = 'source-over';
    L.reps.forEach(function (p, n) {
      var e = en.sea[3 + n], sc = k * ez(p.s);
      ctx.globalCompositeOperation = 'lighter';
      J.glow(ctx, p.x, p.y, (18 + 40 * e) * sc, [[0, J.irid(T, t * 0.1 + n * 0.2, 0.25 + 0.6 * e)], [1, J.irid(T, 0.5, 0)]]);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(' + T.line + ',0.95)'; J.rr(ctx, p.x - 9 * sc, p.y - 6 * sc, 18 * sc, 12 * sc, 5 * sc); ctx.fill();
    });
    J.withK(S, L.platform.kk, function () { J.drawPlatform(ctx, S, bp, en.sea[6], t); });
    J.withK(S, L.phone.kk, function () { J.drawPhone(ctx, S, bp, en.n[0], t); });
    J.withK(S, L.tower.kk, function () { J.drawPylon(ctx, L.tower, S, bp, en.n[1], t); });
    L.pylons.forEach(function (p, n) { J.drawPylon(ctx, p, S, bp, en.pyl[n], t); });
    J.drawPhaseWires(ctx, S, bp, t);
    J.withK(S, L.hub.kk, function () { J.drawHub(ctx, S, bp, en.n[2], t); });
    J.drawTop(ctx, S, t, list);
    J.vignette(ctx, L.W, L.H, T.vig);
  }

  J.scenes.corridor = { build: build, paint: paint, render: render };
})();
