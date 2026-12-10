/* Journey scene, structures: true 3D lattice pylons (yaw rotation, perspective), cell tower panels,
   data-centre hub, phone, satellites, floating platform. Energy (0..1) lights them as data passes. */
(function () {
  'use strict';
  var J = window.Journey, TAU = J.TAU;

  function proj(P, X, Y, Z, c, s, D) {
    var xr = X * c - Z * s, zr = X * s + Z * c, ps = D / (D + zr);
    if (P.iso) return { x: P.x + (xr - zr) * 0.7071, y: P.y - Y * 0.8165 + (xr + zr) * 0.4082, z: xr + zr };
    return { x: P.x + xr * ps, y: P.y - Y * ps, z: zr };
  }

  // 3D lattice tower. bp = beat position (eased), en = energy of the packet passing.
  J.drawPylon = function (ctx, P, S, bp, en, t) {
    var T = S.T, k = S.L.k, n = P.n, yaw = P.yaw + bp * P.spin, c = Math.cos(yaw), s = Math.sin(yaw);
    var D = P.h * 3.2, lv = [], seg = [], i, q, lw = Math.max(0.9, k * 1.1);
    for (i = 0; i <= n; i++) {
      var f = i / n, Y = P.h * f, w = J.lerp(P.w0, P.w1, Math.pow(f, 0.85));
      lv.push([proj(P, -w, Y, -w, c, s, D), proj(P, w, Y, -w, c, s, D), proj(P, w, Y, w, c, s, D), proj(P, -w, Y, w, c, s, D)]);
    }
    function add(a, b, f) { seg.push([a.x, a.y, b.x, b.y, (a.z + b.z) / 2, f]); }
    for (i = 0; i < n; i++) {
      var A = lv[i], B = lv[i + 1], fm = (i + 0.5) / n;
      for (q = 0; q < 4; q++) {
        var q2 = (q + 1) & 3;
        add(A[q], B[q], fm); add(A[q], B[q2], fm); add(A[q2], B[q], fm);
        if (i > 0) add(A[q], A[q2], fm);
      }
    }
    for (q = 0; q < 4; q++) add(lv[n][q], lv[n][(q + 1) & 3], 1);

    ctx.lineCap = 'round';
    [[false, 0.3, 0.75], [true, 0.9, 1.15]].forEach(function (pass) {
      ctx.strokeStyle = 'rgba(' + T.line + ',' + pass[1] + ')';
      ctx.lineWidth = lw * pass[2];
      ctx.beginPath();
      seg.forEach(function (e) { if ((e[4] <= 0) === pass[0]) { ctx.moveTo(e[0], e[1]); ctx.lineTo(e[2], e[3]); } });
      ctx.stroke();
    });

    // Cross arms with insulators; remember the tips for the phase wires
    P.tips = [];
    P.arms.forEach(function (arm, ai) {
      var Y = P.h * arm[0], len = arm[1], L0 = proj(P, -len, Y, 0, c, s, D), R0 = proj(P, len, Y, 0, c, s, D);
      var top = proj(P, 0, Y + P.h * 0.06, 0, c, s, D);
      ctx.strokeStyle = 'rgba(' + T.line + ',0.95)'; ctx.lineWidth = lw * 1.3;
      ctx.beginPath(); ctx.moveTo(L0.x, L0.y); ctx.lineTo(R0.x, R0.y);
      ctx.moveTo(L0.x, L0.y); ctx.lineTo(top.x, top.y); ctx.lineTo(R0.x, R0.y); ctx.stroke();
      [L0, R0].forEach(function (e, ei) {
        var drop = P.h * 0.05, ex = e.x, ey = e.y + drop;
        ctx.strokeStyle = 'rgba(' + T.line + ',0.85)'; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(ex, ey); ctx.stroke();
        var gl = 0.35 + 0.65 * Math.max(en, 0.5 + 0.5 * Math.sin(t * 3 + ai + ei));
        J.glow(ctx, ex, ey, (5 + 7 * en) * k, [[0, J.irid(T, 0.2 * ai + ei * 0.3 + t * 0.1, gl)], [1, J.irid(T, 0.5, 0)]]);
        P.tips.push({ x: ex, y: ey, arm: ai, side: ei });
      });
    });

    // Energy climbing the structure on every beat, plus the steady glow of a passing packet
    var wp = (bp % 1) * 1.2 - 0.1;
    ctx.globalCompositeOperation = 'lighter';
    seg.forEach(function (e) {
      var a = Math.max(0, 1 - Math.abs(e[5] - wp) / 0.15) * 0.55 + en * 0.7 * (1 - 0.4 * e[5]) + (P.level != null && e[5] <= P.level ? 0.5 : 0);
      if (a < 0.05) return;
      a = Math.min(1, a);
      ctx.strokeStyle = J.irid(T, e[5] * 0.7 + t * 0.12, a * (e[4] > 0 ? 0.6 : 1));
      ctx.lineWidth = lw * (1.2 + 2.4 * a);
      ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(e[2], e[3]); ctx.stroke();
    });
    var ap = lv[n][0], tx = P.x, ty = P.y - P.h;
    J.glow(ctx, tx, ty, (9 + 14 * en + 5 * (1 - (bp % 1))) * k, [[0, 'rgba(255,255,255,0.95)'], [0.3, J.irid(T, t * 0.2, 0.55)], [1, J.irid(T, 0.5, 0)]]);
    ctx.globalCompositeOperation = 'source-over';

    if (P.cell) {
      var Yp = [0.8, 0.9];
      Yp.forEach(function (yf) {
        var pts = [0, 1, 2].map(function (a) {
          var ang = yaw + a * TAU / 3, w = J.lerp(P.w0, P.w1, Math.pow(yf, 0.85)) + 3 * k;
          return proj(P, Math.cos(ang) * w * 1.1, P.h * yf, Math.sin(ang) * w * 1.1, 1, 0, D);
        });
        pts.sort(function (a, b) { return b.z - a.z; });
        pts.forEach(function (p) {
          ctx.strokeStyle = 'rgba(255,255,255,' + (p.z > 0 ? 0.45 : 0.95) + ')';
          ctx.lineWidth = 4.5 * k; ctx.lineCap = 'butt';
          ctx.beginPath(); ctx.moveTo(p.x, p.y - 9 * k); ctx.lineTo(p.x, p.y + 9 * k); ctx.stroke();
        });
      });
      ctx.lineCap = 'round';
    }
  };

  // Hanging power lines between the pylon cross arms, with a spark running along each
  J.drawPhaseWires = function (ctx, S, bp, t) {
    var T = S.T, k = S.L.k, ps = S.L.pylons;
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < ps.length - 1; i++) {
      var A = ps[i].tips || [], B = ps[i + 1].tips || [];
      A.forEach(function (a, j) {
        var b = B[j];
        if (!b) return;
        var pts = [], n = 18, q;
        ctx.beginPath();
        for (q = 0; q <= n; q++) {
          var u = q / n, x = J.lerp(a.x, b.x, u), y = J.lerp(a.y, b.y, u) + 13 * k * 4 * u * (1 - u);
          pts.push({ x: x, y: y });
          if (q) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.strokeStyle = 'rgba(' + T.line + ',0.5)'; ctx.lineWidth = 1; ctx.stroke();
        var sp = (bp * 0.5 + j * 0.23 + i * 0.4) % 1, hd = pts[Math.min(n, Math.round(sp * n))];
        J.glow(ctx, hd.x, hd.y, 7 * k, [[0, 'rgba(255,255,255,0.9)'], [0.4, J.irid(T, sp + t * 0.1, 0.5)], [1, J.irid(T, 0.5, 0)]]);
      });
    }
    ctx.globalCompositeOperation = 'source-over';
  };

  J.drawHub = function (ctx, S, bp, en, t) {
    var T = S.T, k = S.L.k, H = S.L.hub, x0 = H.x - H.w / 2, y0 = H.y - H.h, r, c;
    J.glow(ctx, H.x, H.y - H.h * 0.55, (110 + 80 * en) * k, [[0, J.irid(T, t * 0.1, 0.22 + 0.25 * en)], [1, J.irid(T, 0.5, 0)]]);
    var gr = ctx.createLinearGradient(0, y0, 0, H.y);
    gr.addColorStop(0, T.hub[0]); gr.addColorStop(1, T.hub[1]);
    ctx.fillStyle = gr; ctx.fillRect(x0, y0, H.w, H.h);
    ctx.strokeStyle = 'rgba(' + T.line + ',0.8)'; ctx.lineWidth = 1.4;
    ctx.strokeRect(x0, y0, H.w, H.h);
    var cols = 5, rows = 5, cw = H.w / (cols + 1), rh = H.h / (rows + 1), step = Math.floor(bp * 3);
    for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) {
      var idx = r * cols + c, on = ((idx - step) % 7 + 7) % 7 < 2 || J.hash(idx, Math.floor(t * 1.5)) > 0.8 - 0.2 * en;
      ctx.fillStyle = on ? J.irid(T, idx / 25 + t * 0.05, 0.95) : 'rgba(' + T.line + ',0.14)';
      ctx.fillRect(x0 + cw * (c + 0.55), y0 + rh * (r + 0.5), cw * 0.5, rh * 0.45);
    }
    // Dish, turning a little on every beat
    var yaw = bp * 0.25, dx = Math.cos(yaw), cx = H.roof.x, cy = H.roof.y + 10 * k;
    ctx.strokeStyle = 'rgba(' + T.line + ',0.95)'; ctx.lineWidth = 2 * k;
    ctx.beginPath(); ctx.moveTo(H.x, y0); ctx.lineTo(cx, cy); ctx.stroke();
    ctx.fillStyle = 'rgba(' + T.line + ',0.9)';
    ctx.beginPath(); ctx.ellipse(cx, cy - 6 * k, Math.abs(dx) * 18 * k + 2, 9 * k, -0.5, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    J.glow(ctx, cx, cy - 8 * k, (8 + 16 * en) * k, [[0, 'rgba(255,255,255,0.95)'], [0.4, J.irid(T, t * 0.2, 0.6)], [1, J.irid(T, 0.5, 0)]]);
    ctx.globalCompositeOperation = 'source-over';
  };

  J.drawPhone = function (ctx, S, bp, en, t) {
    var T = S.T, k = S.L.k, P = S.L.phone, x = P.x - P.w / 2, y = P.y - P.h, i;
    ctx.globalCompositeOperation = 'lighter';
    for (i = 0; i < 3; i++) {
      var u = ((bp * 0.5 + i / 3) % 1);
      ctx.strokeStyle = J.irid(T, u + i * 0.2, (1 - u) * 0.7);
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(P.x, y + 4 * k, (10 + u * 56) * k, -2.2, -0.9); ctx.stroke();
    }
    J.glow(ctx, P.x, P.y - P.h / 2, (70 + 40 * en) * k, [[0, J.irid(T, t * 0.1, 0.3 + 0.3 * en)], [1, J.irid(T, 0.5, 0)]]);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(' + T.line + ',0.5)';
    ctx.fillRect(P.x - 12 * k, P.y, 24 * k, 14 * k);
    var gr = ctx.createLinearGradient(x, y, x + P.w, y + P.h);
    gr.addColorStop(0, '#f6fbff'); gr.addColorStop(1, '#8fb4d8');
    ctx.fillStyle = gr; J.rr(ctx, x, y, P.w, P.h, 5 * k); ctx.fill();
    var sg = ctx.createLinearGradient(x, y, x, y + P.h);
    sg.addColorStop(0, J.irid(T, t * 0.1, 0.95, -12)); sg.addColorStop(1, J.irid(T, t * 0.1 + 0.4, 0.95, -22));
    ctx.fillStyle = sg; J.rr(ctx, x + 2.5 * k, y + 5 * k, P.w - 5 * k, P.h - 10 * k, 3 * k); ctx.fill();
    for (i = 0; i < 4; i++) {
      var on = ((Math.floor(bp * 2) + i) % 5) < 3 || en > 0.3;
      ctx.fillStyle = on ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.3)';
      ctx.fillRect(x + (5 + i * 4.4) * k, y + P.h * 0.62 - i * 3.2 * k, 2.8 * k, (3 + i * 3.2) * k);
    }
  };

  J.drawSat = function (ctx, S, sat, i, en, t, bp) {
    var T = S.T, k = S.L.k, tilt = sat.tilt + Math.sin(t * 0.6 + i) * 0.08;
    ctx.save(); ctx.translate(sat.x, sat.y + Math.sin(t * 0.8 + i * 2) * 3 * k); ctx.rotate(tilt); ctx.scale(k * (sat.s || 1), k * (sat.s || 1));
    ctx.globalCompositeOperation = 'lighter';
    J.glow(ctx, 0, 0, 46 + 30 * en, [[0, J.irid(T, t * 0.1 + i * 0.2, 0.18 + 0.4 * en)], [1, J.irid(T, 0.5, 0)]]);
    ctx.globalCompositeOperation = 'source-over';
    [-1, 1].forEach(function (sd) {
      var px = sd > 0 ? 9 : -35, g = ctx.createLinearGradient(px, 0, px + 26, 0);
      g.addColorStop(0, '#2a5fd0'); g.addColorStop(0.5, '#6fb4ff'); g.addColorStop(1, '#2a5fd0');
      ctx.fillStyle = g; ctx.fillRect(px, -5, 26, 10);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 0.8; ctx.beginPath();
      for (var q = 1; q < 4; q++) { ctx.moveTo(px + q * 6.5, -5); ctx.lineTo(px + q * 6.5, 5); }
      ctx.moveTo(px, 0); ctx.lineTo(px + 26, 0); ctx.stroke();
      var sh = ((bp * 0.25 + i * 0.3) % 1) * 26;
      ctx.fillStyle = J.irid(T, bp * 0.1 + i * 0.2, 0.55); ctx.fillRect(px + sh - 2, -5, 4, 10);
    });
    ctx.fillStyle = '#f2f8ff'; J.rr(ctx, -9, -8, 18, 16, 3); ctx.fill();
    ctx.fillStyle = J.irid(T, t * 0.2, 0.9); ctx.fillRect(-6, -2, 12, 4);
    ctx.strokeStyle = '#f2f8ff'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, -15); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -17, 4, Math.PI, 0); ctx.stroke();
    ctx.restore();
  };

  // Floating landing platform at the end of the sea cable
  J.drawPlatform = function (ctx, S, bp, en, t) {
    var T = S.T, k = S.L.k, P = S.L.platform, bob = Math.sin(t * 1.4) * 1.5 * k, x = P.x, y = P.y + bob;
    ctx.fillStyle = 'rgba(' + T.line + ',0.95)';
    ctx.beginPath(); ctx.moveTo(x - 30 * k, y - 8 * k); ctx.lineTo(x + 30 * k, y - 8 * k); ctx.lineTo(x + 22 * k, y + 8 * k); ctx.lineTo(x - 22 * k, y + 8 * k); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(' + T.line + ',0.9)'; ctx.lineWidth = 1.6 * k;
    ctx.beginPath(); ctx.moveTo(x, y - 8 * k); ctx.lineTo(x, y - 40 * k);
    ctx.moveTo(x - 24 * k, y - 8 * k); ctx.lineTo(x - 24 * k, y - 20 * k); ctx.moveTo(x + 24 * k, y - 8 * k); ctx.lineTo(x + 24 * k, y - 20 * k); ctx.stroke();
    var ang = t * (1.6 + 2 * en);
    for (var b = 0; b < 3; b++) {
      var a = ang + b * TAU / 3; ctx.beginPath(); ctx.moveTo(x, y - 40 * k); ctx.lineTo(x + Math.cos(a) * 22 * k, y - 40 * k + Math.sin(a) * 22 * k); ctx.stroke();
    }
    ctx.fillStyle = J.irid(T, 0.3, 0.95); ctx.fillRect(x - 28 * k, y - 22 * k, 10 * k, 3 * k); ctx.fillRect(x + 18 * k, y - 22 * k, 10 * k, 3 * k);
    ctx.globalCompositeOperation = 'lighter';
    J.glow(ctx, x, y - 18 * k, (26 + 40 * en) * k, [[0, J.irid(T, t * 0.15, 0.4 + 0.4 * en)], [1, J.irid(T, 0.5, 0)]]);
    ctx.globalCompositeOperation = 'source-over';
  };
})();
