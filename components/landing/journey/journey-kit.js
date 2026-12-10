/* Journey scene kit: helpers every scene composition shares (base layout, gradients, drawing a
   structure under a transform, planet contact points, vignette, sky). A scene registers
   J.scenes[id] = { build(W,H,T) -> L, paint(ctx,W,H,L,T), render(ctx,S,t,B,list) }. */
(function () {
  'use strict';
  var J = window.Journey, TAU = J.TAU;
  J.scenes = J.scenes || {};

  J.baseL = function (W, H) {
    var m = Math.min(W, H);
    return { W: W, H: H, m: m, k: J.clamp(m / 820, 0.55, 1.5), hz: H * 0.7, seabed: H * 0.9, slope0: 0, slope1: 0, landX: 0,
      reps: [], repEnd: { x: 0, y: 0 }, floorPts: [], pylons: [], sats: [], cable: [] };
  };
  J.vgrad = function (ctx, y0, y1, stops) {
    var g = ctx.createLinearGradient(0, y0, 0, y1);
    stops.forEach(function (c, i) { g.addColorStop(i / (stops.length - 1), c); });
    return g;
  };
  // Run fn with a different structure scale / replaced layout entry (phone, hub, platform ...)
  J.withK = function (S, k, fn) { var o = S.L.k; S.L.k = k; fn(); S.L.k = o; };
  J.tmp = function (S, key, val, k, fn) { var o = S.L[key], ok = S.L.k; S.L[key] = val; S.L.k = k; fn(); S.L[key] = o; S.L.k = ok; };
  J.at = function (ctx, x, y, a, fn) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); fn(); ctx.restore(); };

  // Where the sky route and the sea route touch the planet
  J.planetPts = function (L, last) {
    var P = L.planet, pa = Math.atan2(last.y - P.y, last.x - P.x), ba = Math.PI / 2 + 0.18;
    P.inP = { x: P.x + Math.cos(pa) * P.r, y: P.y + Math.sin(pa) * P.r };
    P.outP = { x: P.x + Math.cos(ba) * P.r, y: P.y + Math.sin(ba) * P.r };
  };
  J.hubObj = function (x, y, w, h, k) {
    return { x: x, y: y, w: w, h: h, node: { x: x, y: y - h * 0.55 }, roof: { x: x, y: y - h - 26 * k } };
  };
  J.phoneObj = function (x, y, w, h, k) { return { x: x, y: y - 14 * k, w: w, h: h, top: { x: x, y: y - 14 * k - h } }; };

  // The three first hops every route shares: phone -> tower -> (pylons) -> hub
  J.groundHops = function (L, apex, hubIn, sag, bend) {
    var h0 = J.bow(L.phone.top, apex[0], bend, 22), legs = [], i;
    for (i = 0; i < apex.length - 1; i++) legs.push(J.sagLine(apex[i], apex[i + 1], sag, 16));
    legs.push(J.sagLine(apex[apex.length - 1], hubIn, sag * 0.8, 14));
    legs.push([hubIn, L.hub.node]);
    return [h0, J.join(legs)];
  };
  J.vignette = function (ctx, W, H, a) {
    var g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.5, W / 2, H / 2, Math.max(W, H) * 0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,10,' + a + ')');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  };
  // Sky gradient, nebulae, stars and a sun, painted into a background canvas
  J.paintSky = function (ctx, W, H, hz, T, seed) {
    var r = J.rng(seed || 21), i, m = Math.min(W, H);
    ctx.fillStyle = J.vgrad(ctx, 0, hz, T.sky); ctx.fillRect(0, 0, W, H);
    (T.nebula || []).forEach(function (n) { J.glow(ctx, n[0] * W, n[1] * H, n[2] * m, [[0, 'rgba(' + n[3] + ',0.4)'], [1, 'rgba(' + n[3] + ',0)']]); });
    for (i = 0; i < (T.stars || 0); i++) {
      ctx.fillStyle = 'rgba(255,255,255,' + (0.25 + r() * 0.6).toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(r() * W, r() * hz * 0.95, 0.4 + r() * 1.2, 0, TAU); ctx.fill();
    }
    if (T.sun) {
      var s = T.sun, sx = s.x * W, sy = s.y * H;
      J.glow(ctx, sx, sy, m * s.r, [[0, 'rgba(' + s.c + ',0.9)'], [0.15, 'rgba(' + s.c + ',0.45)'], [0.5, 'rgba(' + s.c + ',0.12)'], [1, 'rgba(' + s.c + ',0)']]);
      if (s.disc) {
        var dg = ctx.createLinearGradient(0, sy - s.disc * m, 0, sy + s.disc * m); dg.addColorStop(0, '#fff3a8'); dg.addColorStop(1, '#ff4fb8');
        ctx.fillStyle = dg; ctx.beginPath(); ctx.arc(sx, sy, s.disc * m, 0, TAU); ctx.fill();
      }
    }
  };
  // The upper layers every scene draws on top: bubbles, packets, landing bursts
  J.drawTop = function (ctx, S, t, list) { J.drawBubbles(ctx, S, t); J.drawPackets(ctx, S, list, t); J.drawEvents(ctx, S, t); };
})();
