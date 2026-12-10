/* Journey scene, core: math helpers, iridescent colour, polylines and the layout of the whole route
   (phone, cell tower, pylons, hub, satellites, planet, sea cable). Shared by every variation. */
(function (g) {
  'use strict';
  var J = g.Journey = {};
  var TAU = Math.PI * 2;
  J.TAU = TAU;

  J.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  J.lerp = function (a, b, k) { return a + (b - a) * k; };
  J.ease = function (k) { return 0.5 - 0.5 * Math.cos(Math.PI * J.clamp(k, 0, 1)); };
  // Deterministic noise in [0, 1)
  J.hash = function (a, b) {
    var v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  J.rng = function (seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  J.glow = function (ctx, x, y, r, stops) {
    var gr = ctx.createRadialGradient(x, y, 0, x, y, r);
    stops.forEach(function (s) { gr.addColorStop(s[0], s[1]); });
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  };

  // Iridescent colour: hue slides over the theme range as phase (in turns) advances.
  J.irid = function (T, ph, a, dl) {
    var h = T.hue + T.range * (0.5 + 0.5 * Math.sin(ph * TAU));
    return 'hsla(' + Math.round(((h % 360) + 360) % 360) + ',100%,' + Math.round(T.light + (dl || 0)) + '%,' + a + ')';
  };

  // Rounded rectangle path (roundRect is missing on older browsers)
  J.rr = function (ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  // Jagged lightning line from a to b
  J.bolt = function (ctx, x0, y0, x1, y1, amp, segs, seed) {
    var dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, i;
    ctx.beginPath(); ctx.moveTo(x0, y0);
    for (i = 1; i < segs; i++) {
      var k = i / segs, o = (J.hash(i, seed) - 0.5) * 2 * amp * Math.sin(k * Math.PI);
      ctx.lineTo(x0 + dx * k + nx * o, y0 + dy * k + ny * o);
    }
    ctx.lineTo(x1, y1);
  };

  // ---- polylines ----
  J.makePath = function (pts) {
    var cum = [0], i;
    for (i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    return { pts: pts, cum: cum, total: cum[cum.length - 1] };
  };
  J.pointAt = function (P, s) {
    var c = P.cum, lo = 0, hi = c.length - 1;
    if (s <= 0) return { x: P.pts[0].x, y: P.pts[0].y };
    if (s >= P.total) return { x: P.pts[hi].x, y: P.pts[hi].y };
    while (hi - lo > 1) { var md = (lo + hi) >> 1; if (c[md] <= s) lo = md; else hi = md; }
    var k = (s - c[lo]) / ((c[hi] - c[lo]) || 1), a = P.pts[lo], b = P.pts[hi];
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
  };
  function join(list) {
    var out = [];
    list.forEach(function (seg, i) { out = out.concat(i ? seg.slice(1) : seg); });
    return out;
  }
  // Curve from a to b, pushed sideways by bend (positive = to the left of travel)
  function bow(a, b, bend, n) {
    var out = [], dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, i;
    for (i = 0; i <= n; i++) {
      var k = i / n, o = bend * Math.sin(k * Math.PI);
      out.push({ x: a.x + dx * k - dy / len * o, y: a.y + dy * k + dx / len * o });
    }
    return out;
  }
  // Hanging wire from a to b
  function sagLine(a, b, sag, n) {
    var out = [], i;
    for (i = 0; i <= n; i++) {
      var k = i / n;
      out.push({ x: J.lerp(a.x, b.x, k), y: J.lerp(a.y, b.y, k) + sag * 4 * k * (1 - k) });
    }
    return out;
  }
  function route(hops, apexes) {
    var pts = join(hops), idx = [0], n = 0;
    hops.forEach(function (h) { n += h.length - 1; idx.push(n); });
    var path = J.makePath(pts);
    var apexS = apexes.map(function (a) {
      var best = 0, bd = 1e9;
      pts.forEach(function (p, i) { var d = Math.hypot(p.x - a.x, p.y - a.y); if (d < bd) { bd = d; best = i; } });
      return path.cum[best];
    });
    return {
      hops: hops, pts: pts, path: path, total: path.total, apexS: apexS,
      nodeS: idx.map(function (i) { return path.cum[i]; }),
      nodePts: idx.map(function (i) { return pts[i]; })
    };
  }

  J.route = route; J.bow = bow; J.sagLine = sagLine; J.join = join;

  // Layout of every structure for a viewport, plus the two routes (sky and sea).
  J.build = function (W, H, T) {
    var P = W < H * 0.9, m = Math.min(W, H), k = J.clamp(P ? W / 520 : m / 820, 0.55, 1.5);
    var hz = H * (T.sea + (P ? 0.03 : 0)), seabed = Math.max(hz + 56, H - 76);
    var X = P ? { phone: 0.09, tower: 0.24, pyl: [0.4], hub: 0.58, coast: 0.7, land: 0.9 }
              : { phone: 0.055, tower: 0.135, pyl: [0.205, 0.27], hub: 0.335, coast: 0.41, land: 0.885 };
    var L = { W: W, H: H, m: m, k: k, P: P, hz: hz, seabed: seabed };
    L.slope0 = X.coast * W - 0.02 * W;
    L.slope1 = X.coast * W + (P ? 0.05 : 0.06) * W;

    var th = J.clamp(hz - (P ? 0.36 : 0.43) * H, 0.15 * H, (P ? 0.2 : 0.26) * H);
    L.tower = { x: X.tower * W, y: hz, h: th, w0: 24 * k, w1: 4 * k, n: 14, yaw: 0.4, spin: 0.1, arms: [], cell: true };
    L.pylons = X.pyl.map(function (f, i) {
      return { x: f * W, y: hz, h: th * 0.72, w0: 17 * k, w1: 3.5 * k, n: 11, yaw: 0.7 + i * 0.9, spin: i % 2 ? -0.09 : 0.09, arms: [[0.6, 34 * k], [0.8, 26 * k]] };
    });
    var hw = 92 * k, hh = 104 * k, hx = X.hub * W;
    L.hub = { x: hx, y: hz, w: hw, h: hh, node: { x: hx, y: hz - hh * 0.55 }, roof: { x: hx, y: hz - hh - 26 * k } };
    var pw = 26 * k, ph = 50 * k, px = X.phone * W;
    L.phone = { x: px, y: hz - 14 * k, w: pw, h: ph, top: { x: px, y: hz - 14 * k - ph } };

    var SF = P ? [[0.66, 0.6], [0.42, 0.55], [0.52, 0.47], [0.5, 0.4]] : [[0.45, 0.5], [0.535, 0.33], [0.63, 0.18], [0.745, 0.12]];
    L.sats = SF.map(function (f, i) { return { x: f[0] * W, y: f[1] * H, tilt: (i % 2 ? 0.35 : -0.3) }; });
    var pr = (T.planetR || 1) * (P ? 0.2 * W : 0.165 * m);
    L.planet = { x: (P ? 0.78 : 0.86) * W, y: (P ? 0.43 : 0.3) * H, r: pr };
    var s4 = L.sats[3], pa = Math.atan2(s4.y - L.planet.y, s4.x - L.planet.x);
    L.planet.inA = pa;
    L.planet.inP = { x: L.planet.x + Math.cos(pa) * pr, y: L.planet.y + Math.sin(pa) * pr };
    var ba = Math.PI / 2 + 0.18;
    L.planet.outP = { x: L.planet.x + Math.cos(ba) * pr, y: L.planet.y + Math.sin(ba) * pr };
    L.landX = X.land * W;
    L.platform = { x: L.landX, y: hz, node: { x: L.landX, y: hz - 16 * k } };

    // Shared first hops: phone -> tower -> pylons -> hub
    var apex = [L.tower].concat(L.pylons).map(function (p) { return { x: p.x, y: p.y - p.h }; });
    var h0 = bow(L.phone.top, apex[0], -34 * k, 22);
    var legs = [], i;
    for (i = 0; i < apex.length - 1; i++) legs.push(sagLine(apex[i], apex[i + 1], 14 * k, 16));
    var last = apex[apex.length - 1], hubIn = { x: hx - hw / 2, y: hz - hh * 0.92 };
    legs.push(sagLine(last, hubIn, 12 * k, 14));
    legs.push([hubIn, L.hub.node]);
    var h1 = join(legs);

    // Sky: hub -> roof dish -> satellites -> planet
    var skyHops = [h0, h1, join([[L.hub.node, L.hub.roof], bow(L.hub.roof, L.sats[0], 24 * k, 24)])];
    for (i = 0; i < 3; i++) skyHops.push(bow(L.sats[i], L.sats[i + 1], (i % 2 ? -1 : 1) * 18 * k, 24));
    skyHops.push(bow(L.sats[3], L.planet.inP, 14 * k, 20));

    // Sea: hub -> down through the ground -> seabed run with repeaters -> riser -> platform -> planet
    var r1 = { x: L.slope1 + 14 * k, y: seabed - 8 * k }, cp = { x: hx, y: seabed - 4 * k }, down = [];
    for (i = 0; i <= 26; i++) {
      var q = i / 26, a = 1 - q;
      down.push({ x: a * a * hx + 2 * a * q * cp.x + q * q * r1.x, y: a * a * hz + 2 * a * q * cp.y + q * q * r1.y });
    }
    function floorY(x) { return seabed - 8 * k + Math.sin(x * 0.011) * 5 * k; }
    function run(x0, x1) {
      var out = [], n = Math.max(2, Math.round(Math.abs(x1 - x0) / 14)), j;
      for (j = 0; j <= n; j++) { var x = J.lerp(x0, x1, j / n); out.push({ x: x, y: floorY(x) }); }
      return out;
    }
    var span = L.landX - r1.x, x2 = r1.x + span / 3, x3 = r1.x + span * 2 / 3;
    var riser = [], rb = floorY(L.landX);
    for (i = 0; i <= 12; i++) riser.push({ x: L.landX + Math.sin(i * 0.9) * 2 * k, y: J.lerp(rb, hz, i / 12) });
    var seaHops = [h0, h1, join([[L.hub.node, { x: hx, y: hz }], down]), run(r1.x, x2), run(x2, x3),
      join([run(x3, L.landX), riser, [{ x: L.landX, y: hz }, L.platform.node]]),
      bow(L.platform.node, L.planet.outP, 10 * k, 24)];
    L.reps = [r1, { x: x2, y: floorY(x2) }, { x: x3, y: floorY(x3) }];
    L.repEnd = { x: L.landX, y: seabed - 8 * k };
    L.cable = join(seaHops.slice(2, 6));
    L.floorPts = run(r1.x, L.landX);

    L.sky = route(skyHops, apex);
    L.sea = route(seaHops, apex);
    return L;
  };
})(window);
