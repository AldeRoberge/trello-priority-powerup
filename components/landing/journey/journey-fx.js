/* Journey scene, data packets: one packet per beat hops from node to node (one hop per beat, eased),
   alternating between the sky route and the sea route. Draws the iridescent trail, the jagged
   electricity around it and the burst when a packet lands on a node. */
(function () {
  'use strict';
  var J = window.Journey, TAU = J.TAU, HOPS = 7;

  // Works out which packets are in flight at beat B and the energy every node holds.
  J.waves = function (S, B) {
    var T = S.T, L = S.L, d = T.density, en = S.en, list = [], i, key;
    ['sky', 'sea'].forEach(function (n) { for (i = 0; i < 8; i++) en[n][i] = 0; });
    for (i = 0; i < L.pylons.length; i++) en.pyl[i] = 0;
    S.ev.length = 0;
    var w1 = Math.floor(B / d), w0 = Math.max(0, Math.floor((B - HOPS - 2) / d));
    for (var w = w0; w <= w1; w++) {
      var nm = (w & 1) ? 'sea' : 'sky', R = L[nm], u = B - w * d;
      var hop = Math.min(HOPS - 1, Math.floor(u)), f = u - hop, e = J.ease(Math.min(1, f / 0.78));
      var s = R.nodeS[hop] + e * (R.nodeS[hop + 1] - R.nodeS[hop]);
      var fade = u >= HOPS ? Math.max(0, 1 - (u - HOPS) / 1.3) : (f > 0.78 ? 1 - (f - 0.78) / 0.22 * 0.3 : 1);
      if (fade <= 0) continue;
      list.push({ R: R, nm: nm, w: w, u: u, s: s, fade: fade, hop: hop });
      en[nm][0] = Math.max(en[nm][0], Math.exp(-u * 3));
      for (i = 1; i < R.apexS.length; i++) {
        var dd = (s - R.apexS[i]) / (70 * L.k), v0 = Math.exp(-dd * dd);
        if (i - 1 < L.pylons.length && v0 > en.pyl[i - 1]) en.pyl[i - 1] = v0;
      }
      for (var j = 1; j <= HOPS; j++) {
        var a = u - ((j - 1) + 0.78);
        if (a < 0 || a > 2.4) continue;
        var v = Math.exp(-a * 2.4);
        if (v > en[nm][j]) en[nm][j] = v;
        if (a < 1.4) S.ev.push({ p: R.nodePts[j], a: a / 1.4, seed: w * 13 + j, big: j === HOPS });
        if (!((S.fired[w] || 0) & (1 << j))) { S.fired[w] = (S.fired[w] || 0) | (1 << j); S.onArrive(nm, j); }
      }
    }
    for (key in S.fired) if (+key < w0 - 2) delete S.fired[key];
    for (i = 0; i < 8; i++) en.n[i] = Math.max(en.sky[i], en.sea[i]);
    return list;
  };

  J.drawPackets = function (ctx, S, list, t) {
    var T = S.T, k = S.L.k, qt = Math.floor(t * 18);
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    list.forEach(function (p) {
      var R = p.R, tl = Math.min(R.total * 0.14, 300 * k), n = 26, i, pts = [];
      for (i = 0; i <= n; i++) pts.push(J.pointAt(R.path, p.s - tl * (1 - i / n)));
      var ph0 = t * T.hs / 100 + p.w * 0.13 + (p.nm === 'sea' ? 0.3 : 0);
      for (i = 1; i <= n; i++) {
        var u = i / n, a = pts[i - 1], b = pts[i], ph = ph0 + u * 0.6;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = J.irid(T, ph, p.fade * u * 0.28); ctx.lineWidth = (3 + 11 * u) * k; ctx.stroke();
        ctx.strokeStyle = J.irid(T, ph, p.fade * u * 0.95); ctx.lineWidth = (1 + 3 * u) * k; ctx.stroke();
        if (u > 0.5) { ctx.strokeStyle = 'rgba(255,255,255,' + (p.fade * (u - 0.5) * 1.5).toFixed(2) + ')'; ctx.lineWidth = 1.3 * k; ctx.stroke(); }
      }
      // Electricity crackling around the trail
      var amp = 8 * k * T.arcs;
      for (var pass = 0; pass < 2; pass++) {
        ctx.beginPath();
        for (i = 0; i <= n; i++) {
          var q0 = pts[Math.max(0, i - 1)], q1 = pts[Math.min(n, i + 1)], dx = q1.x - q0.x, dy = q1.y - q0.y, ln = Math.hypot(dx, dy) || 1;
          var off = (J.hash(i + p.w * 17 + pass * 5, qt) - 0.5) * 2 * amp * (i / n);
          var x = pts[i].x - dy / ln * off, y = pts[i].y + dx / ln * off;
          if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.strokeStyle = pass ? 'rgba(255,255,255,' + (0.55 * p.fade).toFixed(2) + ')' : J.irid(T, ph0 + 0.2, 0.8 * p.fade);
        ctx.lineWidth = (pass ? 0.8 : 1.4) * k; ctx.stroke();
      }
      var h = pts[n];
      J.glow(ctx, h.x, h.y, 24 * k, [[0, 'rgba(255,255,255,' + p.fade.toFixed(2) + ')'], [0.2, J.irid(T, ph0 + 0.6, 0.7 * p.fade)], [1, J.irid(T, ph0, 0)]]);
    });
    ctx.globalCompositeOperation = 'source-over';
  };

  // Rings and bolts where a packet lands
  J.drawEvents = function (ctx, S, t) {
    var T = S.T, k = S.L.k, qt = Math.floor(t * 18);
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    S.ev.forEach(function (e) {
      var a = e.a, p = e.p, fa = 1 - a, b;
      ctx.lineWidth = (1 + 2 * fa) * k;
      ctx.strokeStyle = J.irid(T, e.seed * 0.07, fa * 0.85);
      ctx.beginPath(); ctx.arc(p.x, p.y, (10 + 70 * a) * k * (e.big ? 1.5 : 1), 0, TAU); ctx.stroke();
      ctx.strokeStyle = J.irid(T, e.seed * 0.07 + 0.35, fa * 0.5);
      ctx.beginPath(); ctx.arc(p.x, p.y, (6 + 44 * a) * k * (e.big ? 1.5 : 1), 0, TAU); ctx.stroke();
      if (a < 0.45) {
        var nb = e.big ? 9 : 5, fb = 1 - a / 0.45;
        for (b = 0; b < nb; b++) {
          var ang = J.hash(b, e.seed) * TAU, len = (22 + J.hash(b + 9, e.seed) * 40) * k * (e.big ? 1.6 : 1) * fb;
          J.bolt(ctx, p.x, p.y, p.x + Math.cos(ang) * len, p.y + Math.sin(ang) * len, 6 * k * T.arcs, 5, b + qt * 3);
          ctx.strokeStyle = J.irid(T, e.seed * 0.1 + b * 0.1, fb); ctx.lineWidth = 1.8 * k; ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,' + (fb * 0.8).toFixed(2) + ')'; ctx.lineWidth = 0.7 * k; ctx.stroke();
        }
      }
    });
    ctx.globalCompositeOperation = 'source-over';
  };

  // Beams, wires and the radio link between nodes
  J.drawLinks = function (ctx, S, t) {
    var T = S.T, k = S.L.k, en = S.en;
    function line(pts) { ctx.beginPath(); pts.forEach(function (p, i) { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    var hops = S.L.sky.hops;
    // wire between tower, pylons and hub
    line(hops[1]); ctx.strokeStyle = 'rgba(' + T.line + ',0.8)'; ctx.lineWidth = 1.3 * k; ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    var beams = [[S.L.sky.hops[0], en.n[1], true]];
    S.L.sky.hops.forEach(function (h, i) { if (i >= 2) beams.push([h, en.sky[i + 1], false]); });
    beams.push([S.L.sea.hops[6], en.sea[7], false]);
    beams.forEach(function (b) {
      var e = b[1];
      line(b[0]); ctx.strokeStyle = J.irid(T, t * 0.05, 0.08 + 0.22 * e); ctx.lineWidth = 9 * k; ctx.stroke();
      ctx.setLineDash(b[2] ? [2 * k, 7 * k] : [7 * k, 9 * k]); ctx.lineDashOffset = -t * 40 * k;
      ctx.strokeStyle = J.irid(T, t * 0.05 + 0.3, 0.35 + 0.5 * e); ctx.lineWidth = 1.7 * k; ctx.stroke(); ctx.setLineDash([]);
    });
    ctx.globalCompositeOperation = 'source-over';
  };
})();
