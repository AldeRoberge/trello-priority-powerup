/* Journey scene, world: the static backdrop (sky, hills, sea, seabed, land) painted once per theme and
   size, and the solarpunk planet (sprite plus animated turbines, atmosphere and ring). */
(function () {
  'use strict';
  var J = window.Journey, TAU = J.TAU;

  function vgrad(ctx, y0, y1, stops) {
    var g = ctx.createLinearGradient(0, y0, 0, y1);
    stops.forEach(function (c, i) { g.addColorStop(i / (stops.length - 1), c); });
    return g;
  }
  function landPath(ctx, L) {
    ctx.beginPath(); ctx.moveTo(0, L.hz); ctx.lineTo(L.slope0, L.hz);
    ctx.quadraticCurveTo(L.slope0 + (L.slope1 - L.slope0) * 0.15, L.seabed, L.slope1, L.seabed);
    ctx.lineTo(L.slope1, L.H); ctx.lineTo(0, L.H); ctx.closePath();
  }
  function fan(ctx, vx, vy, y1, W, spread, rows, line, a) {
    var i;
    ctx.strokeStyle = 'rgba(' + line + ',' + a + ')'; ctx.lineWidth = 1; ctx.beginPath();
    for (i = -9; i <= 9; i++) { ctx.moveTo(vx, vy); ctx.lineTo(vx + i * spread, y1); }
    for (i = 1; i <= rows; i++) { var y = vy + (y1 - vy) * Math.pow(i / rows, 1.9); ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();
  }

  J.paintBg = function (ctx, W, H, L, T) {
    var r = J.rng(21), k = L.k, hz = L.hz, sb = L.seabed, i, x, g;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = vgrad(ctx, 0, hz, T.sky); ctx.fillRect(0, 0, W, H);
    (T.nebula || []).forEach(function (n) {
      J.glow(ctx, n[0] * W, n[1] * H, n[2] * L.m, [[0, 'rgba(' + n[3] + ',0.4)'], [1, 'rgba(' + n[3] + ',0)']]);
    });
    for (i = 0; i < (T.stars || 0); i++) {
      ctx.fillStyle = 'rgba(255,255,255,' + (0.25 + r() * 0.6).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(r() * W, r() * hz * 0.92, 0.4 + r() * 1.2, 0, TAU); ctx.fill();
    }
    if (T.sun) {
      var s = T.sun, sx = s.x * W, sy = s.y * H;
      J.glow(ctx, sx, sy, L.m * s.r, [[0, 'rgba(' + s.c + ',0.9)'], [0.15, 'rgba(' + s.c + ',0.45)'], [0.5, 'rgba(' + s.c + ',0.12)'], [1, 'rgba(' + s.c + ',0)']]);
      if (s.disc) {
        var dg = ctx.createLinearGradient(0, sy - s.disc * L.m, 0, sy + s.disc * L.m);
        dg.addColorStop(0, '#fff3a8'); dg.addColorStop(1, '#ff4fb8');
        ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(sx, sy, s.disc * L.m, 0, TAU); ctx.fill();
      }
    }
    if (T.storm) {
      for (i = 0; i < 12; i++) J.glow(ctx, r() * W, r() * hz * 0.45, (0.18 + r() * 0.2) * L.m, [[0, 'rgba(8,12,24,0.75)'], [1, 'rgba(8,12,24,0)']]);
    }
    // Distant hills: the far shore
    ctx.fillStyle = T.hill; ctx.beginPath(); ctx.moveTo(0, hz);
    for (x = 0; x <= W; x += 18) ctx.lineTo(x, hz - (Math.sin(x * 0.004 + 1) * 0.5 + 0.5) * 0.06 * H - (Math.sin(x * 0.013) * 0.5 + 0.5) * 0.02 * H);
    ctx.lineTo(W, hz); ctx.closePath(); ctx.fill();

    // Seabed
    ctx.fillStyle = vgrad(ctx, sb - 30, H, T.sand);
    ctx.beginPath(); ctx.moveTo(L.slope0, hz);
    ctx.quadraticCurveTo(L.slope0 + (L.slope1 - L.slope0) * 0.15, sb, L.slope1, sb);
    for (x = L.slope1; x <= W + 20; x += 20) ctx.lineTo(x, sb - 2 * k + Math.sin(x * 0.011) * 5 * k);
    ctx.lineTo(W, H); ctx.lineTo(L.slope0, H); ctx.closePath(); ctx.fill();
    function floorY(px) { return sb - 2 * k + Math.sin(px * 0.011) * 5 * k; }
    for (i = 0; i < 16; i++) {                                   // rocks
      x = L.slope1 + 30 + r() * (W - L.slope1 - 40);
      ctx.fillStyle = 'rgba(' + T.rock + ',' + (0.4 + r() * 0.3).toFixed(2) + ')';
      ctx.beginPath(); ctx.ellipse(x, floorY(x) + 3 * k, (6 + r() * 16) * k, (3 + r() * 6) * k, 0, 0, TAU); ctx.fill();
    }
    for (i = 0; i < (T.coral || 0); i++) {                      // coral fans and kelp
      x = L.slope1 + 40 + r() * (W - L.slope1 - 60); var by = floorY(x) + 3 * k, h = (22 + r() * 46) * k, col = T.coralCols[i % T.coralCols.length];
      ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = (2 + r() * 2) * k;
      for (var b = -2; b <= 2; b++) {
        ctx.beginPath(); ctx.moveTo(x, by);
        ctx.quadraticCurveTo(x + b * h * 0.12, by - h * 0.5, x + b * h * 0.3, by - h * (0.8 + 0.1 * (2 - Math.abs(b)))); ctx.stroke();
      }
    }
    for (i = 0; i < (T.kelp || 0); i++) {
      x = L.slope1 + 20 + r() * (W - L.slope1 - 40); var kh = (50 + r() * 90) * k;
      ctx.strokeStyle = 'rgba(' + T.kelpCol + ',0.55)'; ctx.lineWidth = 3 * k; ctx.beginPath(); ctx.moveTo(x, floorY(x) + 3 * k);
      for (var q = 1; q <= 6; q++) ctx.lineTo(x + Math.sin(q * 1.3 + i) * 7 * k, floorY(x) - kh * q / 6);
      ctx.stroke();
    }
    // Water over the seabed
    ctx.globalAlpha = T.seaA; ctx.fillStyle = vgrad(ctx, hz, H, T.seaCols); ctx.fillRect(0, hz, W, H - hz); ctx.globalAlpha = 1;
    for (i = 0; i < 6; i++) {                                    // light shafts
      x = L.slope1 + r() * (W - L.slope1); var sw = (30 + r() * 60) * k;
      var rg = ctx.createLinearGradient(0, hz, 0, sb);
      rg.addColorStop(0, 'rgba(255,255,255,0.14)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(x, hz); ctx.lineTo(x + sw, hz); ctx.lineTo(x + sw * 2.2 - 70 * k, sb); ctx.lineTo(x - 70 * k, sb); ctx.closePath(); ctx.fill();
    }
    if (T.hatch) {
      ctx.save(); ctx.beginPath(); ctx.rect(L.slope1, hz, W - L.slope1, sb - hz); ctx.clip();
      ctx.strokeStyle = 'rgba(' + T.line + ',0.1)'; ctx.lineWidth = 1; ctx.beginPath();
      for (x = L.slope1 - H; x < W; x += 9) { ctx.moveTo(x, sb); ctx.lineTo(x + (sb - hz), hz); }
      ctx.stroke(); ctx.restore();
    }
    if (T.grid) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, sb + 6 * k, W, H); ctx.clip();
      fan(ctx, W * 0.6, sb, H, W, W * 0.12, 8, T.line, 0.28); ctx.restore();
    }

    // Land, with the far trees and grass on top
    ctx.fillStyle = vgrad(ctx, hz, H, T.land); landPath(ctx, L); ctx.fill();
    ctx.save(); landPath(ctx, L); ctx.clip();
    if (T.grid) fan(ctx, L.slope0 * 0.45, hz, H, L.slope1, L.slope1 * 0.1, 9, T.line, 0.4);
    ctx.restore();
    for (i = 0; i < (T.trees || 0); i++) {
      x = 14 + r() * (L.slope0 - 30); var th = (28 + r() * 54) * k;
      ctx.strokeStyle = 'rgba(40,24,16,0.8)'; ctx.lineWidth = 3 * k;
      ctx.beginPath(); ctx.moveTo(x, hz + 2); ctx.lineTo(x, hz - th * 0.6); ctx.stroke();
      for (var c = 0; c < 4; c++) {
        ctx.fillStyle = T.treeCols[(i + c) % T.treeCols.length];
        ctx.beginPath(); ctx.arc(x + (c - 1.5) * th * 0.16, hz - th * (0.65 + 0.12 * (c % 2)), th * 0.26, 0, TAU); ctx.fill();
      }
    }
    if (T.grass) {
      ctx.globalAlpha = 0.92;
      for (x = -6; x < L.slope0 + 6; x += 7 * (0.6 + r() * 0.8)) {
        var gh = (10 + r() * 34) * k, bend = (r() - 0.4) * gh * 0.5;
        ctx.fillStyle = T.grass[Math.floor(r() * T.grass.length)];
        ctx.beginPath(); ctx.moveTo(x - 2.4, hz + 3); ctx.quadraticCurveTo(x - 1 + bend * 0.15, hz - gh * 0.55, x + bend, hz - gh);
        ctx.quadraticCurveTo(x + 1.6 + bend * 0.15, hz - gh * 0.5, x + 3, hz + 3); ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(L.slope0, hz); ctx.lineTo(W, hz); ctx.stroke();
    if (T.blueprint) {
      ctx.lineWidth = 1;
      for (x = 0; x < W; x += 24) { ctx.strokeStyle = 'rgba(255,255,255,' + (x % 120 ? 0.06 : 0.15) + ')'; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (var y = 0; y < H; y += 24) { ctx.strokeStyle = 'rgba(255,255,255,' + (y % 120 ? 0.06 : 0.15) + ')'; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    }
  };

  // ---- planet ----
  var POUT = [-2.85, -2.35, -1.8, -1.2, -0.6, 0, 0.35, 2.9, 2.55];
  J.TURBINES = [-2.6, -2.1, -1.5, -0.9, -0.3];

  function feature(ctx, kind, T, r) {
    var P = T.planet, u = r * 0.01;
    if (kind === 0) {                                            // glass dome
      var g = ctx.createLinearGradient(0, -9 * u, 0, 0); g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(' + P.atm + ',0.5)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 8 * u, 8 * u, 0, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -8 * u); ctx.stroke();
    } else if (kind === 1) {                                     // tree
      ctx.strokeStyle = 'rgba(60,40,20,0.9)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -6 * u); ctx.stroke();
      ctx.fillStyle = P.tree; ctx.beginPath(); ctx.arc(0, -9 * u, 4.5 * u, 0, TAU); ctx.arc(-3 * u, -6.5 * u, 3.2 * u, 0, TAU); ctx.arc(3 * u, -6.5 * u, 3.2 * u, 0, TAU); ctx.fill();
    } else if (kind === 2) {                                     // spire
      ctx.strokeStyle = 'rgba(' + T.line + ',0.95)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-2 * u, 0); ctx.lineTo(0, -15 * u); ctx.lineTo(2 * u, 0); ctx.stroke();
      ctx.fillStyle = J.irid(T, 0.3, 1); ctx.beginPath(); ctx.arc(0, -15 * u, 1.8 * u, 0, TAU); ctx.fill();
    } else {                                                     // small pylon
      ctx.strokeStyle = 'rgba(' + T.line + ',0.95)'; ctx.lineWidth = 1.1; ctx.beginPath();
      ctx.moveTo(-3 * u, 0); ctx.lineTo(-0.8 * u, -12 * u); ctx.moveTo(3 * u, 0); ctx.lineTo(0.8 * u, -12 * u);
      ctx.moveTo(-3 * u, 0); ctx.lineTo(0.8 * u, -12 * u); ctx.moveTo(3 * u, 0); ctx.lineTo(-0.8 * u, -12 * u);
      ctx.moveTo(-5 * u, -9 * u); ctx.lineTo(5 * u, -9 * u); ctx.stroke();
    }
  }

  J.makePlanet = function (T, r) {
    var P = T.planet, R = Math.ceil(r * 1.45), cv = document.createElement('canvas'), i;
    cv.width = cv.height = R * 2;
    var ctx = cv.getContext('2d'), rn = J.rng(T.seed || 5);
    POUT.forEach(function (a, n) {
      ctx.save(); ctx.translate(R + Math.cos(a) * r * 0.99, R + Math.sin(a) * r * 0.99); ctx.rotate(a + Math.PI / 2);
      feature(ctx, n % 4, T, r); ctx.restore();
    });
    ctx.save(); ctx.beginPath(); ctx.arc(R, R, r, 0, TAU); ctx.clip();
    var g = ctx.createRadialGradient(R - r * 0.35, R - r * 0.4, r * 0.1, R, R, r * 1.05);
    g.addColorStop(0, P.hi); g.addColorStop(0.45, P.sea); g.addColorStop(1, P.deep);
    ctx.fillStyle = g; ctx.fillRect(0, 0, R * 2, R * 2);
    for (i = 0; i < 8; i++) {
      var a = rn() * TAU, d = Math.sqrt(rn()) * r * 0.85, cx = R + Math.cos(a) * d, cy = R + Math.sin(a) * d;
      for (var b = 0; b < 6; b++) {
        ctx.fillStyle = P.land; ctx.globalAlpha = 0.9;
        ctx.beginPath(); ctx.arc(cx + (rn() - 0.5) * r * 0.3, cy + (rn() - 0.5) * r * 0.2, (0.05 + rn() * 0.12) * r, 0, TAU); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (i = 0; i < 12; i++) {
      ctx.fillStyle = 'rgba(255,255,255,' + (0.12 + rn() * 0.18).toFixed(2) + ')';
      ctx.beginPath(); ctx.ellipse(R + (rn() - 0.5) * r * 1.6, R + (rn() - 0.5) * r * 1.6, (0.1 + rn() * 0.25) * r, (0.015 + rn() * 0.03) * r, rn() * 0.8 - 0.4, 0, TAU); ctx.fill();
    }
    if (T.wire) {
      ctx.strokeStyle = 'rgba(' + T.line + ',0.55)'; ctx.lineWidth = 1;
      for (i = -3; i <= 3; i++) { ctx.beginPath(); ctx.ellipse(R, R + i * r * 0.26, r * Math.sqrt(1 - Math.pow(i * 0.26, 2)), r * 0.09, 0, 0, TAU); ctx.stroke(); }
      for (i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(R, R, r * Math.abs(Math.cos(i * 0.52)), r, 0, 0, TAU); ctx.stroke(); }
    }
    var tg = ctx.createRadialGradient(R - r * 0.5, R - r * 0.5, r * 0.4, R - r * 0.5, R - r * 0.5, r * 1.75);
    tg.addColorStop(0, 'rgba(0,0,30,0)'); tg.addColorStop(0.55, 'rgba(0,0,30,0)'); tg.addColorStop(1, 'rgba(0,0,30,0.62)');
    ctx.fillStyle = tg; ctx.fillRect(0, 0, R * 2, R * 2);
    for (i = 0; i < 40; i++) {                                   // lights on the night side
      var la = rn() * TAU, ld = Math.sqrt(rn()) * r * 0.9, lx = R + Math.cos(la) * ld, ly = R + Math.sin(la) * ld;
      if (lx + ly < R * 2 + r * 0.1) continue;
      ctx.fillStyle = J.irid(T, rn(), 0.9); ctx.fillRect(lx, ly, 1.6, 1.6);
    }
    ctx.restore();
    return cv;
  };

  function ringArc(ctx, S, front, t) {
    var P = S.L.planet, T = S.T, i;
    for (i = 0; i < 3; i++) {
      ctx.strokeStyle = J.irid(T, i * 0.2 + t * 0.05, 0.55 - i * 0.12); ctx.lineWidth = (3 - i) * S.L.k * 1.5;
      ctx.beginPath(); ctx.ellipse(P.x, P.y, P.r * (1.6 + i * 0.12), P.r * (0.36 + i * 0.03), -0.32, front ? 0 : Math.PI, front ? Math.PI : TAU); ctx.stroke();
    }
  }

  J.drawPlanet = function (ctx, S, bp, t, enIn, enOut) {
    var P = S.L.planet, T = S.T, k = S.L.k, R = S.planetSpr.width / 2, i;
    ctx.globalCompositeOperation = 'lighter';
    J.glow(ctx, P.x, P.y, P.r * (1.55 + 0.05 * Math.sin(bp * 0.5)), [[0.55, 'rgba(' + T.planet.atm + ',0.28)'], [0.7, 'rgba(' + T.planet.atm + ',0.1)'], [1, 'rgba(' + T.planet.atm + ',0)']]);
    ctx.globalCompositeOperation = 'source-over';
    if (T.ring) ringArc(ctx, S, false, t);
    ctx.drawImage(S.planetSpr, P.x - R, P.y - R);
    ctx.globalCompositeOperation = 'lighter';
    var rim = ctx.createLinearGradient(P.x - P.r, P.y - P.r, P.x + P.r, P.y + P.r);
    rim.addColorStop(0, J.irid(T, t * 0.1, 0.8)); rim.addColorStop(0.6, J.irid(T, t * 0.1 + 0.3, 0.15)); rim.addColorStop(1, J.irid(T, 0.5, 0));
    ctx.strokeStyle = rim; ctx.lineWidth = 2.5 * k; ctx.beginPath(); ctx.arc(P.x, P.y, P.r, 0, TAU); ctx.stroke();
    [[P.inP, enIn], [P.outP, enOut]].forEach(function (e) {
      var pt = e[0], en = e[1];
      J.glow(ctx, pt.x, pt.y, (14 + 46 * en) * k, [[0, 'rgba(255,255,255,' + (0.4 + 0.5 * en).toFixed(2) + ')'], [0.4, J.irid(T, t * 0.2, 0.3 + 0.4 * en)], [1, J.irid(T, 0.5, 0)]]);
    });
    ctx.globalCompositeOperation = 'source-over';
    J.TURBINES.forEach(function (a, n) {                         // spinning wind turbines on the limb
      var bx = P.x + Math.cos(a) * P.r * 0.99, by = P.y + Math.sin(a) * P.r * 0.99, ux = Math.cos(a), uy = Math.sin(a), h = P.r * 0.17;
      var hx = bx + ux * h, hy = by + uy * h, ang = t * (1.4 + n * 0.25 + 3 * (enIn + enOut)) + n;
      ctx.strokeStyle = 'rgba(' + T.line + ',0.95)'; ctx.lineWidth = 1.5 * k; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(hx, hy);
      for (i = 0; i < 3; i++) { var ba = ang + i * TAU / 3; ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(ba) * P.r * 0.11, hy + Math.sin(ba) * P.r * 0.11); }
      ctx.stroke();
    });
    if (T.ring) ringArc(ctx, S, true, t);
  };
})();
