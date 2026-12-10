/* Scenes "diorama", "giant" and "mirror".
   diorama: an isometric block world, pylons drawn with an isometric camera, the sea cable inside a glass water block.
   giant: the panorama in a storm with a huge dark pylon in the foreground throwing arcs at the network.
   mirror: the panorama laid out around a calm horizon, with the sky and planet rippling in the water. */
(function () {
  'use strict';
  var J = window.Journey, TAU = J.TAU;

  // ---- diorama ----
  var LX = 330, LY = 220, SY = 150, SX1 = 900, ZB = -90, ZW = -8;

  function dBuild(W, H, T) {
    var L = J.baseL(W, H), P = W < H * 0.9, s = P ? W / 880 : Math.min(W / 1300, H / 820), k = J.clamp(s * 0.85, 0.45, 1.4), i;
    var O = P ? { x: W * 0.03 + 155 * s, y: H * 0.5 } : { x: W * 0.4, y: H * 0.26 };
    function iso(X, Y, z) { return { x: O.x + (X - Y) * 0.7071 * s, y: O.y + (X + Y) * 0.4082 * s - z * 0.8165 * s }; }
    function seg(a, b, n) { var o = [], j; for (j = 0; j <= n; j++) { var u = j / n; o.push(iso(J.lerp(a[0], b[0], u), J.lerp(a[1], b[1], u), J.lerp(a[2], b[2], u))); } return o; }
    L.iso = iso; L.s = s; L.k = k; L.O = O;
    var CD = -50, tl = 42 * 0.8165 * s;
    L.surf = function (p) { return p.y - tl; };
    var pb = iso(30, 120, 0), tb = iso(95, 120, 0), p1b = iso(155, 120, 0), p2b = iso(205, 120, 0), hb = iso(270, 120, 0);
    L.phone = J.phoneObj(pb.x, pb.y, 26 * k, 50 * k, k);
    L.tower = { x: tb.x, y: tb.y, h: 200 * s, w0: 22 * s, w1: 4 * s, n: 14, yaw: 0.4, spin: 0.1, arms: [], cell: true, iso: true };
    L.pylons = [p1b, p2b].map(function (q, n) { return { x: q.x, y: q.y, h: 140 * s, w0: 16 * s, w1: 3.4 * s, n: 11, yaw: 0.7 + n, spin: n ? -0.09 : 0.09, arms: [[0.6, 30 * s], [0.8, 24 * s]], iso: true }; });
    var hh = 95;
    L.hub = { x: hb.x, y: hb.y, node: iso(270, 120, hh * 0.55), roof: iso(270, 120, hh + 24) };
    L.hubIn = iso(250, 120, hh * 0.9);
    L.planet = { x: W * (P ? 0.78 : 0.88), y: H * (P ? 0.4 : 0.17), r: (P ? 0.13 * W : 0.09 * L.m) * (T.planetR || 1) };
    L.sats = [[250, 170, 230], [450, 120, 400], [650, 90, 330], [820, 60, 470]].map(function (f, n) {
      var q = iso(f[0], f[1], f[2]); q.ground = iso(f[0], f[1], 0); q.tilt = n % 2 ? 0.3 : -0.3; q.s = 1; return q;
    });
    J.planetPts(L, L.sats[3]);
    var apex = [L.tower].concat(L.pylons).map(function (q) { return { x: q.x, y: q.y - q.h * 0.8165 }; });
    var g = J.groundHops(L, apex, L.hubIn, 8 * k, -20 * k);
    var sky = [g[0], g[1], J.join([[L.hub.node, L.hub.roof], J.bow(L.hub.roof, L.sats[0], 18 * k, 24)])];
    for (i = 0; i < 3; i++) sky.push(J.bow(L.sats[i], L.sats[i + 1], (i % 2 ? -1 : 1) * 14 * k, 24));
    sky.push(J.bow(L.sats[3], L.planet.inP, 12 * k, 20));
    var A = [270, 120, 0], B2 = [270, 100, CD], r1 = [400, 100, CD], r2 = [580, 100, CD], r3 = [740, 100, CD], rb = [880, 100, CD], rs = [880, 100, 0];
    L.platform = { x: iso(880, 100, 0).x, y: iso(880, 100, 0).y, node: iso(880, 100, 26) };
    var sea = [g[0], g[1], J.join([[L.hub.node, iso(270, 120, 0)], seg(A, B2, 8), seg(B2, r1, 18)]), seg(r1, r2, 16), seg(r2, r3, 16),
      J.join([seg(r3, rb, 10), seg(rb, rs, 8), [L.platform.node]]), J.bow(L.platform.node, L.planet.outP, 10 * k, 24)];
    function top(p) { p.top = p.y - tl; return p; }
    L.reps = [r1, r2, r3].map(function (r) { return top(iso(r[0], r[1], r[2])); });
    L.repEnd = top(iso(rb[0], rb[1], rb[2]));
    L.floorPts = seg(r1, rb, 40).map(top);
    L.cable = J.join(sea.slice(2, 6)); L.cableP = J.makePath(L.cable);
    L.sky = J.route(sky, apex); L.sea = J.route(sea, apex);
    L.hz = O.y;
    return L;
  }
  function poly(ctx, pts) { ctx.beginPath(); pts.forEach(function (p, i) { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); ctx.closePath(); }
  function lg(ctx, a, b, c0, c1) { var g = ctx.createLinearGradient(a.x, a.y, b.x, b.y); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; }

  function dPaint(ctx, W, H, L, T) {
    var iso = L.iso, s = L.s, i, r = J.rng(4);
    J.paintSky(ctx, W, H, H, T, 71);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc(r() * W, r() * H, 1 + r() * 2, 0, TAU); ctx.fill(); }
    // Land block
    var a = iso(0, 0, 0), b = iso(LX, 0, 0), c = iso(LX, LY, 0), d = iso(0, LY, 0);
    poly(ctx, [d, c, iso(LX, LY, ZB), iso(0, LY, ZB)]); ctx.fillStyle = lg(ctx, d, iso(0, LY, ZB), '#8a5a3a', '#3a2418'); ctx.fill();
    poly(ctx, [iso(LX, SY, 0), c, iso(LX, LY, ZB), iso(LX, SY, ZB)]); ctx.fillStyle = lg(ctx, c, iso(LX, LY, ZB), '#6a4228', '#2a1a10'); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1;
    for (i = 1; i < 4; i++) { var z = ZB * i / 4; ctx.beginPath(); ctx.moveTo(iso(0, LY, z).x, iso(0, LY, z).y); ctx.lineTo(iso(LX, LY, z).x, iso(LX, LY, z).y); ctx.stroke(); }
    poly(ctx, [a, b, c, d]); ctx.fillStyle = lg(ctx, a, c, '#9be860', '#4aa83a'); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath();
    for (i = 1; i < 8; i++) { var p0 = iso(LX * i / 8, 0, 0), p1 = iso(LX * i / 8, LY, 0), q0 = iso(0, LY * i / 8, 0), q1 = iso(LX, LY * i / 8, 0); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.moveTo(q0.x, q0.y); ctx.lineTo(q1.x, q1.y); }
    ctx.stroke();
    [[60, 190], [140, 185], [300, 195], [40, 60], [200, 40]].forEach(function (q) {
      var tp = iso(q[0], q[1], 0), cp = iso(q[0], q[1], 46);
      ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(tp.x, tp.y); ctx.lineTo(cp.x, cp.y + 6 * s); ctx.stroke();
      ctx.fillStyle = '#2f9a3a'; ctx.beginPath(); ctx.arc(cp.x, cp.y, 17 * s, 0, TAU); ctx.fill(); ctx.fillStyle = '#4fc85a'; ctx.beginPath(); ctx.arc(cp.x - 4 * s, cp.y - 4 * s, 10 * s, 0, TAU); ctx.fill();
    });
    // Water block interior (glass is added live on top)
    var w0 = iso(LX, 0, ZW), w1 = iso(SX1, 0, ZW), w2 = iso(SX1, SY, ZW), w3 = iso(LX, SY, ZW);
    poly(ctx, [w3, w2, iso(SX1, SY, ZB), iso(LX, SY, ZB)]); ctx.fillStyle = lg(ctx, w3, iso(LX, SY, ZB), '#1a8ac8', '#062a5a'); ctx.fill();
    poly(ctx, [w1, w2, iso(SX1, SY, ZB), iso(SX1, 0, ZB)]); ctx.fillStyle = lg(ctx, w2, iso(SX1, SY, ZB), '#126aa8', '#04203e'); ctx.fill();
    poly(ctx, [w0, w1, w2, w3]); ctx.fillStyle = lg(ctx, w0, w2, '#3ac8f0', '#1a78c8'); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath();
    for (i = 1; i < 10; i++) { var f = LX + (SX1 - LX) * i / 10, e0 = iso(f, 0, ZW), e1 = iso(f, SY, ZW); ctx.moveTo(e0.x, e0.y); ctx.lineTo(e1.x, e1.y); }
    ctx.stroke();
  }

  function box(ctx, L, S, X, Y, w, d, h, bp, en, t) {
    var iso = L.iso, T = S.T, a = iso(X - w / 2, Y - d / 2, h), b = iso(X + w / 2, Y - d / 2, h), c = iso(X + w / 2, Y + d / 2, h), e = iso(X - w / 2, Y + d / 2, h);
    var c0 = iso(X + w / 2, Y + d / 2, 0), e0 = iso(X - w / 2, Y + d / 2, 0), b0 = iso(X + w / 2, Y - d / 2, 0), i, j;
    poly(ctx, [e, c, c0, e0]); ctx.fillStyle = lg(ctx, e, e0, '#f4f8ff', '#a8bcd8'); ctx.fill();
    poly(ctx, [b, c, c0, b0]); ctx.fillStyle = lg(ctx, b, b0, '#c0d0e8', '#7088b0'); ctx.fill();
    poly(ctx, [a, b, c, e]); ctx.fillStyle = '#ffffff'; ctx.fill();
    var step = Math.floor(bp * 3);
    for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) {
      var u = (i + 0.3) / 4, v = (j + 0.3) / 4, u2 = (i + 0.7) / 4, v2 = (j + 0.7) / 4, idx = i * 4 + j, on = ((idx - step) % 6 + 6) % 6 < 2 || en > 0.4;
      var p = { x: e.x + (c.x - e.x) * u + (e0.x - e.x) * v, y: e.y + (c.y - e.y) * u + (e0.y - e.y) * v }, q = { x: e.x + (c.x - e.x) * u2 + (e0.x - e.x) * v2, y: e.y + (c.y - e.y) * u2 + (e0.y - e.y) * v2 };
      ctx.fillStyle = on ? J.irid(T, idx / 16 + t * 0.05, 0.95) : 'rgba(60,80,120,0.25)';
      poly(ctx, [p, { x: q.x, y: p.y + (q.y - p.y) * 0 + (q.y - p.y) * 0.0 }, q, { x: p.x, y: q.y }]); ctx.fill();
    }
    var dp = iso(X, Y, h + 12);
    ctx.fillStyle = 'rgba(60,80,120,0.9)'; ctx.beginPath(); ctx.ellipse(dp.x, dp.y, 14 * L.s, 7 * L.s, -0.5, 0, TAU); ctx.fill();
  }

  function dRender(ctx, S, t, B, list) {
    var L = S.L, T = S.T, en = S.en, k = L.k, s = L.s, iso = L.iso, bp = Math.floor(B) + J.ease(B % 1), i;
    ctx.drawImage(S.bg, 0, 0, L.W, L.H);
    J.drawPlanet(ctx, S, bp, t, en.sky[7], en.sea[7]);
    J.drawLinks(ctx, S, t);
    L.sats.forEach(function (q, n) {
      ctx.fillStyle = 'rgba(0,0,30,0.3)'; ctx.beginPath(); ctx.ellipse(q.ground.x, q.ground.y, 16 * s, 6 * s, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.setLineDash([2, 5]); ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.ground.x, q.ground.y); ctx.stroke(); ctx.setLineDash([]);
      J.drawSat(ctx, S, q, n, en.sky[3 + n], t, bp);
    });
    // Cable inside the water block
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); L.cable.forEach(function (p, n) { if (n) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); });
    ctx.strokeStyle = 'rgba(4,10,26,0.9)'; ctx.lineWidth = 7 * k; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2.4 * k; ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; ctx.setLineDash([2 * k, 14 * k]); ctx.lineDashOffset = -t * 50 * k;
    ctx.strokeStyle = J.irid(T, t * 0.1, 0.9); ctx.lineWidth = 2.4 * k; ctx.stroke(); ctx.setLineDash([]); ctx.globalCompositeOperation = 'source-over';
    L.reps.forEach(function (p, n) {
      var e = en.sea[3 + n]; ctx.globalCompositeOperation = 'lighter'; J.glow(ctx, p.x, p.y, (16 + 36 * e) * k, [[0, J.irid(T, n * 0.2 + t * 0.1, 0.3 + 0.6 * e)], [1, J.irid(T, 0.5, 0)]]); ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#fff'; J.rr(ctx, p.x - 9 * k, p.y - 6 * k, 18 * k, 12 * k, 5 * k); ctx.fill();
    });
    J.drawBubbles(ctx, S, t);
    // Glass: translucent top, front and end faces with a sliding highlight
    var w0 = iso(LX, 0, ZW), w1 = iso(SX1, 0, ZW), w2 = iso(SX1, SY, ZW), w3 = iso(LX, SY, ZW);
    poly(ctx, [w3, w2, iso(SX1, SY, ZB), iso(LX, SY, ZB)]); ctx.fillStyle = 'rgba(140,225,255,0.16)'; ctx.fill();
    poly(ctx, [w1, w2, iso(SX1, SY, ZB), iso(SX1, 0, ZB)]); ctx.fillStyle = 'rgba(140,225,255,0.1)'; ctx.fill();
    poly(ctx, [w0, w1, w2, w3]); ctx.fillStyle = 'rgba(160,235,255,0.2)'; ctx.fill();
    var hx = LX + ((t * 90) % (SX1 - LX)), h0 = iso(hx, 0, ZW), h1 = iso(hx, SY, ZW);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(h0.x, h0.y); ctx.lineTo(h1.x, h1.y); ctx.stroke();
    ctx.strokeStyle = 'rgba(220,245,255,0.8)'; ctx.lineWidth = 1.4; poly(ctx, [w0, w1, w2, w3]); ctx.stroke();
    var f0 = iso(LX, SY, ZB), f1 = iso(SX1, SY, ZB), f2 = iso(SX1, 0, ZB);
    ctx.beginPath(); ctx.moveTo(w3.x, w3.y); ctx.lineTo(f0.x, f0.y); ctx.lineTo(f1.x, f1.y); ctx.lineTo(f2.x, f2.y); ctx.lineTo(w1.x, w1.y); ctx.moveTo(w2.x, w2.y); ctx.lineTo(f1.x, f1.y); ctx.stroke();
    // Land structures, back to front
    J.withK(S, k, function () { J.drawPhone(ctx, S, bp, en.n[0], t); });
    J.drawPylon(ctx, L.tower, S, bp, en.n[1], t);
    L.pylons.forEach(function (p, n) { J.drawPylon(ctx, p, S, bp, en.pyl[n], t); });
    J.drawPhaseWires(ctx, S, bp, t);
    box(ctx, L, S, 270, 120, 60, 60, 95, bp, en.n[2], t);
    J.withK(S, k, function () { J.drawPlatform(ctx, S, bp, en.sea[6], t); });
    J.drawPackets(ctx, S, list, t); J.drawEvents(ctx, S, t);
    J.vignette(ctx, L.W, L.H, T.vig);
  }

  // ---- giant ----
  function gBuild(W, H, T) {
    var L = J.build(W, H, T); L.noVig = true;
    L.giant = { x: W * 0.97, y: H * 1.12, h: H * 1.35, w0: H * 0.21, w1: H * 0.04, n: 18, yaw: 0.55, spin: 0.05, arms: [[0.5, H * 0.34], [0.68, H * 0.27], [0.85, H * 0.19]] };
    return L;
  }
  function gRender(ctx, S, t, B, list) {
    var L = S.L, T = S.T, g = L.giant, k = L.k, kick = Math.exp(-(B % 1) * 5), bp = Math.floor(B) + J.ease(B % 1), line = T.line, i, qb = Math.floor(B * 3);
    J.renderPanorama(ctx, S, t, B, list);
    T.line = '4,8,18'; L.k = k * 3.2;
    J.drawPylon(ctx, g, S, bp, 0.25 + 0.6 * kick, t);
    T.line = line; L.k = k;
    var targets = [L.tower, L.pylons[0], L.pylons[1]].map(function (q) { return { x: q.x, y: q.y - q.h }; }).concat([L.hub.roof, L.sats[0]]);
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    (g.tips || []).forEach(function (tip, n) {
      if (J.hash(n, Math.floor(B)) < 0.35) return;
      var tg = targets[Math.floor(J.hash(n + 3, Math.floor(B)) * targets.length)];
      J.bolt(ctx, tip.x, tip.y, tg.x, tg.y, 60 * k, 14, qb + n);
      ctx.strokeStyle = J.irid(T, n * 0.15 + t * 0.2, kick * 0.9); ctx.lineWidth = 3 * k; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,' + kick.toFixed(2) + ')'; ctx.lineWidth = 1.1 * k; ctx.stroke();
    });
    ctx.globalCompositeOperation = 'source-over';
    J.vignette(ctx, L.W, L.H, T.vig);
  }

  // ---- mirror ----
  function mRender(ctx, S, t, B, list) {
    S.hook = function (c, tt) {
      var L = S.L, cv = c.canvas, dpr = cv.width / L.W, hz = L.hz, x0 = L.slope0, w = L.W - x0, depth = Math.min(hz * 0.6, L.seabed - hz), y;
      c.save();
      for (y = 0; y < depth; y += 3) {
        var f = 1 - y / depth, dx = Math.sin(y * 0.09 + tt * 2.2) * (2 + y * 0.03);
        c.globalAlpha = 0.5 * f * f;
        c.drawImage(cv, x0 * dpr, (hz - y - 3) * dpr, w * dpr, 3 * dpr, x0 + dx, hz + y, w, 3);
      }
      c.restore();
    };
    J.renderPanorama(ctx, S, t, B, list);
  }

  J.scenes.diorama = { build: dBuild, paint: dPaint, render: dRender };
  J.scenes.giant = { build: gBuild, paint: function (c, W, H, L, T) { J.paintBg(c, W, H, L, T); }, render: gRender };
  J.scenes.mirror = { build: J.build, paint: function (c, W, H, L, T) { J.paintBg(c, W, H, L, T); }, render: mRender };
})();
