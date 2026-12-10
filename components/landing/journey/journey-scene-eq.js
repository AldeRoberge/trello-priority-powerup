/* Scenes "equalizer" and "follow".
   equalizer: a skyline of 3D pylons whose lit rungs bounce like an audio spectrum, mirrored in the water.
   follow: the panorama laid out 2.8 screens wide; the camera rides along with the leading packet. */
(function () {
  'use strict';
  var J = window.Journey, TAU = J.TAU;
  var PAT = [0.5, 0.85, 1, 0.7, 0.55, 0.9, 0.6, 0.95, 0.75, 0.5, 0.8];

  function eqBuild(W, H, T) {
    var L = J.baseL(W, H), k = L.k, P = W < H * 0.9, hz = H * (P ? 0.66 : 0.64), seabed = Math.max(hz + 56, H - 76), i;
    L.hz = hz; L.seabed = seabed;
    function px(f) { return f * W; }
    var X = P ? { ph: 0.07, tw: 0.2, p: [0.33, 0.44], hub: 0.6, deco: 0, land: 0.9 } : { ph: 0.035, tw: 0.1, p: [0.17, 0.24], hub: 0.33, deco: 11, land: 0.885 };
    var th = H * (P ? 0.2 : 0.24);
    L.phone = J.phoneObj(px(X.ph), hz, 26 * k, 50 * k, k);
    L.tower = { x: px(X.tw), y: hz, h: th, w0: 22 * k, w1: 4 * k, n: 14, yaw: 0.4, spin: 0.1, arms: [], cell: true };
    L.pylons = X.p.map(function (f, n) { return { x: px(f), y: hz, h: th * 0.72, w0: 16 * k, w1: 3.4 * k, n: 11, yaw: 0.7 + n, spin: n ? -0.09 : 0.09, arms: [[0.6, 30 * k], [0.8, 24 * k]] }; });
    L.hub = J.hubObj(px(X.hub), hz, 92 * k, 104 * k, k);
    L.deco = [];
    for (i = 0; i < X.deco; i++) {
      var f = 0.42 + i * 0.044;
      L.deco.push({ x: px(f), y: hz, h: th * (0.6 + 0.5 * PAT[i % PAT.length]), w0: 15 * k, w1: 3 * k, n: 12, yaw: i * 0.8, spin: 0.12, arms: [[0.7, 22 * k]], i: i });
    }
    L.planet = { x: W * (P ? 0.8 : 0.9), y: H * (P ? 0.5 : 0.22), r: (P ? 0.17 * W : 0.1 * L.m) * (T.planetR || 1) };
    var SF = P ? [[0.3, 0.56], [0.5, 0.54], [0.42, 0.48], [0.6, 0.47]] : [[0.45, 0.34], [0.56, 0.2], [0.67, 0.31], [0.78, 0.15]];
    L.sats = SF.map(function (f, n) { return { x: f[0] * W, y: f[1] * H, tilt: n % 2 ? 0.3 : -0.3, s: 1 }; });
    J.planetPts(L, L.sats[3]);
    var apex = [L.tower].concat(L.pylons).map(function (q) { return { x: q.x, y: q.y - q.h }; });
    var g = J.groundHops(L, apex, { x: L.hub.x - L.hub.w / 2, y: hz - L.hub.h * 0.92 }, 12 * k, -26 * k);
    var sky = [g[0], g[1], J.join([[L.hub.node, L.hub.roof], J.bow(L.hub.roof, L.sats[0], 22 * k, 24)])];
    for (i = 0; i < 3; i++) sky.push(J.bow(L.sats[i], L.sats[i + 1], (i % 2 ? -1 : 1) * 16 * k, 24));
    sky.push(J.bow(L.sats[3], L.planet.inP, 12 * k, 20));
    L.landX = W * X.land; L.slope1 = 0;
    var r1 = { x: W * (P ? 0.66 : 0.5), y: seabed - 8 * k }, hx = L.hub.x, cp = { x: hx, y: seabed - 4 * k }, down = [];
    for (i = 0; i <= 26; i++) { var q = i / 26, a = 1 - q; down.push({ x: a * a * hx + 2 * a * q * cp.x + q * q * r1.x, y: a * a * hz + 2 * a * q * cp.y + q * q * r1.y }); }
    function fy(x) { return seabed - 8 * k + Math.sin(x * 0.011) * 5 * k; }
    function run(x0, x1) { var o = [], n = Math.max(2, Math.round(Math.abs(x1 - x0) / 14)), j; for (j = 0; j <= n; j++) { var x = J.lerp(x0, x1, j / n); o.push({ x: x, y: fy(x) }); } return o; }
    var span = L.landX - r1.x, x2 = r1.x + span / 3, x3 = r1.x + span * 2 / 3, riser = [], rb = fy(L.landX);
    for (i = 0; i <= 12; i++) riser.push({ x: L.landX + Math.sin(i * 0.9) * 2 * k, y: J.lerp(rb, hz, i / 12) });
    L.platform = { x: L.landX, y: hz, node: { x: L.landX, y: hz - 16 * k } };
    var sea = [g[0], g[1], J.join([[L.hub.node, { x: hx, y: hz }], down]), run(r1.x, x2), run(x2, x3),
      J.join([run(x3, L.landX), riser, [{ x: L.landX, y: hz }, L.platform.node]]), J.bow(L.platform.node, L.planet.outP, 10 * k, 24)];
    L.reps = [r1, { x: x2, y: fy(x2) }, { x: x3, y: fy(x3) }]; L.repEnd = { x: L.landX, y: rb };
    L.floorPts = run(r1.x, L.landX); L.cable = J.join(sea.slice(2, 6)); L.cableP = J.makePath(L.cable);
    L.sky = J.route(sky, apex); L.sea = J.route(sea, apex);
    return L;
  }

  function eqPaint(ctx, W, H, L, T) {
    var hz = L.hz, i;
    J.paintSky(ctx, W, H, hz, T, 17);
    // Banded sun behind the skyline
    var sx = W * 0.5, sy = hz - 0.02 * H, sr = 0.22 * L.m, sg = ctx.createLinearGradient(0, sy - sr, 0, sy);
    sg.addColorStop(0, '#ffe06a'); sg.addColorStop(1, '#ff3d9a');
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, hz); ctx.clip(); ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, sr, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(11,2,32,0.9)';
    for (i = 0; i < 8; i++) { var y = sy - sr * (0.08 + i * 0.12); ctx.fillRect(sx - sr, y, sr * 2, 1.5 + i * 0.9); }
    ctx.restore();
    ctx.fillStyle = J.vgrad(ctx, hz, H, T.seaCols); ctx.fillRect(0, hz, W, H - hz);
    var land = J.vgrad(ctx, hz, hz + 60, ['#120830', '#2a1060']); ctx.fillStyle = land; ctx.fillRect(0, hz, L.hub.x + L.hub.w, 8);
    ctx.fillStyle = '#120830'; ctx.beginPath(); ctx.moveTo(0, hz); ctx.lineTo(L.hub.x + L.hub.w, hz); ctx.quadraticCurveTo(L.hub.x + L.hub.w + 40, hz + 40, L.hub.x + L.hub.w + 120, L.seabed); ctx.lineTo(0, L.H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,90,200,0.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0, hz); ctx.lineTo(W, hz); ctx.stroke();
  }

  function eqRender(ctx, S, t, B, list) {
    var L = S.L, T = S.T, en = S.en, k = L.k, bp = Math.floor(B) + J.ease(B % 1), kick = Math.exp(-(B % 1) * 5), i;
    ctx.drawImage(S.bg, 0, 0, L.W, L.H);
    J.drawLinks(ctx, S, t);
    J.drawPlanet(ctx, S, bp, t, en.sky[7], en.sea[7]);
    L.sats.forEach(function (s, n) { J.drawSat(ctx, S, s, n, en.sky[3 + n], t, bp); });
    // Spectrum pylons, drawn once flipped as a reflection and once upright
    L.deco.forEach(function (p) { p.level = 0.18 + 0.8 * Math.pow(0.5 + 0.5 * Math.sin(TAU * (bp / 4 - p.i * 0.085)), 2) * (0.65 + 0.35 * kick); });
    ctx.save(); ctx.translate(0, 2 * L.hz); ctx.scale(1, -1); ctx.globalAlpha = 0.22;
    L.deco.forEach(function (p) { J.drawPylon(ctx, p, S, bp, 0, t); });
    ctx.restore();
    L.deco.forEach(function (p) { J.drawPylon(ctx, p, S, bp, 0, t); });
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.4; ctx.beginPath();
    for (i = 0; i <= L.W; i += 10) { var y = L.hz + Math.sin(i * 0.02 + t * 1.5) * 2 * k; if (i) ctx.lineTo(i, y); else ctx.moveTo(i, y); }
    ctx.stroke();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); L.cable.forEach(function (p, n) { if (n) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); });
    ctx.strokeStyle = 'rgba(4,10,26,0.88)'; ctx.lineWidth = 7.5 * k; ctx.stroke(); ctx.strokeStyle = 'rgba(' + T.line + ',0.4)'; ctx.lineWidth = 2.6 * k; ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; ctx.setLineDash([2 * k, 14 * k]); ctx.lineDashOffset = -t * 50 * k;
    ctx.strokeStyle = J.irid(T, t * 0.1, 0.85); ctx.lineWidth = 2.4 * k; ctx.stroke(); ctx.setLineDash([]); ctx.globalCompositeOperation = 'source-over';
    L.reps.forEach(function (p, n) {
      var e = en.sea[3 + n]; ctx.globalCompositeOperation = 'lighter'; J.glow(ctx, p.x, p.y, (18 + 40 * e) * k, [[0, J.irid(T, n * 0.2 + t * 0.1, 0.25 + 0.6 * e)], [1, J.irid(T, 0.5, 0)]]); ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(' + T.line + ',0.95)'; J.rr(ctx, p.x - 9 * k, p.y - 6 * k, 18 * k, 12 * k, 5 * k); ctx.fill();
    });
    J.drawPlatform(ctx, S, bp, en.sea[6], t);
    J.drawPylon(ctx, L.tower, S, bp, en.n[1], t);
    L.pylons.forEach(function (p, n) { J.drawPylon(ctx, p, S, bp, en.pyl[n], t); });
    J.drawPhaseWires(ctx, S, bp, t);
    J.drawHub(ctx, S, bp, en.n[2], t); J.drawPhone(ctx, S, bp, en.n[0], t);
    J.drawTop(ctx, S, t, list);
    J.vignette(ctx, L.W, L.H, T.vig);
  }

  // ---- follow cam ----
  function fBuild(W, H, T) {
    var L = J.build(Math.round(W * 2.8), H, T);
    L.noVig = true; L.bgW = L.W; L.bgDpr = 1; L.viewW = W;
    return L;
  }
  function fRender(ctx, S, t, B, list) {
    var L = S.L, lead = null, tx = 0, rate = 0.9;
    list.forEach(function (p) { if (!lead || p.u > lead.u) lead = p; });
    if (lead) { tx = J.clamp(J.pointAt(lead.R.path, lead.s).x - L.viewW * 0.42, 0, L.W - L.viewW); rate = 2.6; }
    S.cam = (S.cam || 0) + (tx - (S.cam || 0)) * (1 - Math.exp(-S.dt * rate));
    var hero = document.querySelector('.bl-hero'); if (hero) hero.style.opacity = String(J.clamp(1 - S.cam / (L.viewW * 0.35), 0, 1));
    ctx.save(); ctx.translate(-S.cam, 0); J.renderPanorama(ctx, S, t, B, list); ctx.restore();
    J.vignette(ctx, L.viewW, L.H, S.T.vig);
  }

  J.scenes.equalizer = { build: eqBuild, paint: eqPaint, render: eqRender };
  J.scenes.follow = { build: fBuild, paint: function (ctx, W, H, L, T) { J.paintBg(ctx, W, H, L, T); }, render: fRender };
})();
