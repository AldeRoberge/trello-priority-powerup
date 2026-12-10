/* Landing scene: geometry of the pylon, cell tower, power lines and mindmap for a given viewport,
   plus the helpers that draw a lattice tower. landing-pylon.js paints and animates it. */
(function (global) {
  'use strict';

  var DEG = Math.PI / 180;

  // Seeded PRNG so the layout is identical on every resize
  function rng(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function lerp(a, b, k) { return a + (b - a) * k; }

  // Point at o + a*v + b*u (u = up axis of a tilted structure, v = lateral axis)
  function at(o, a, b, u, v) {
    return { x: o.x + a * v.x + b * u.x, y: o.y + a * v.y + b * u.y };
  }

  function hwAt(g, b) { return lerp(g.hw0, g.hw1, Math.pow(b / g.hgt, 0.9)); }

  // Arm tips where the power lines attach (order: left, right per arm)
  function armPoints(g) {
    var out = [];
    g.arms.forEach(function (a) {
      var bA = g.hgt * a.h, A = hwAt(g, bA) * a.k, bS = bA - g.hgt * 0.035;
      [-1, 1].forEach(function (sd) {
        out.push(at(g.o, sd * A * 0.94, bS - g.hgt * 0.055, g.u, g.v));
      });
    });
    return out;
  }

  function mid(p, e, sag) {
    return {
      x: (p.x + e.x) / 2,
      y: (p.y + e.y) / 2 + Math.hypot(e.x - p.x, e.y - p.y) * sag
    };
  }

  // Quadratic bezier point
  function pt(e, k) {
    var i = 1 - k;
    return {
      x: i * i * e.p0.x + 2 * i * k * e.c.x + k * k * e.p1.x,
      y: i * i * e.p0.y + 2 * i * k * e.c.y + k * k * e.p1.y
    };
  }

  // Radial glow disc
  function glow(ctx, x, y, r, stops) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function build(W, H) {
    var m = Math.min(W, H);
    var sun = { x: W * 0.18, y: H * 0.16 };
    // Portrait screens centre the title: a nearly upright pylon at the left edge stays clear of it.
    var portrait = W < H;
    var tilt = (portrait ? 6 : 20) * DEG;

    var py = {
      o: { x: W * (portrait ? 0.04 : 0.12), y: H * 1.04 },
      u: { x: Math.sin(tilt), y: -Math.cos(tilt) },
      v: { x: Math.cos(tilt), y: Math.sin(tilt) },
      hgt: H * 1.3,
      hw0: Math.min(W * 0.16, H * 0.3),
      n: 16,
      // Portrait: cross arms sit higher so they stay above the title.
      arms: portrait
        ? [{ h: 0.66, k: 1.5 }, { h: 0.8, k: 1.25 }, { h: 0.93, k: 0.95 }]
        : [{ h: 0.56, k: 1.5 }, { h: 0.72, k: 1.25 }, { h: 0.88, k: 0.95 }]
    };
    py.hw1 = py.hw0 * 0.1;

    var cell = {
      o: { x: W * 0.9, y: H * 1.03 },
      u: { x: Math.sin(4 * DEG), y: -Math.cos(4 * DEG) },
      v: { x: Math.cos(4 * DEG), y: Math.sin(4 * DEG) },
      th: 4 * DEG,
      hgt: H * 0.78,
      hw0: Math.max(12, Math.min(W * 0.035, 44)),
      hw1: 2,
      n: 12,
      arms: []
    };

    // Targets of the power lines, as fractions of the viewport
    var ends = portrait ? [
      [-0.12, 0.02], [1.12, -0.05], [-0.1, 0.3],
      [1.1, 0.08], [0.5, -0.1], [1.14, 0.16]
    ] : [
      [-0.12, 0.05], [1.12, -0.06], [-0.1, 0.45],
      [1.1, 0.28], [0.36, -0.14], [1.14, 0.62]
    ];
    var wires = armPoints(py).map(function (p, i) {
      var e = { x: ends[i][0] * W, y: ends[i][1] * H };
      return { p0: p, c: mid(p, e, 0.06), p1: e, speed: 0.07 + (i % 3) * 0.025, phase: i * 0.21 };
    });

    // Mindmap overlay
    var NF = [
      [0.42, 0.12], [0.56, 0.22], [0.72, 0.1], [0.86, 0.26], [0.62, 0.4],
      [0.8, 0.48], [0.46, 0.34], [0.3, 0.26], [0.9, 0.66], [0.68, 0.72],
      [0.52, 0.6], [0.36, 0.46], [0.22, 0.58], [0.08, 0.42]
    ];
    var nodes = NF.map(function (f) { return { x: f[0] * W, y: f[1] * H }; });
    var PAIRS = [
      [0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [4, 6], [6, 7], [7, 0], [6, 11],
      [11, 12], [12, 13], [4, 10], [10, 9], [9, 8], [5, 8], [10, 11], [3, 5], [13, 7]
    ];
    var net = PAIRS.map(function (pr, i) {
      var a = nodes[pr[0]], b = nodes[pr[1]];
      var dx = b.x - a.x, dy = b.y - a.y, sg = i % 2 ? 1 : -1;
      return {
        p0: a,
        c: { x: (a.x + b.x) / 2 - dy * 0.14 * sg, y: (a.y + b.y) / 2 + dx * 0.14 * sg },
        p1: b,
        speed: 0.14 + (i % 5) * 0.04,
        phase: (i * 0.37) % 1
      };
    });

    var br = rng(11);
    var bokeh = [];
    for (var i = 0; i < 14; i++) {
      bokeh.push({
        x: br(), y: br(), r: 14 + br() * 56,
        sp: 4 + br() * 6, ph: br() * 6
      });
    }

    // Grass band: a darker back row, then a taller bright front row.
    var gr = rng(7);
    var blades = [];
    [
      { hMin: 0.03, hMax: 0.085, step: 5, col: ['#2c8f22', '#3aa52c', '#258a1e'] },
      { hMin: 0.05, hMax: 0.13, step: 8, col: ['#5fd23e', '#7de35a', '#4cc23a', '#9bee6e'] }
    ].forEach(function (row) {
      for (var x = -8; x < W + 8; x += row.step * (0.6 + gr() * 0.8)) {
        var h = lerp(row.hMin, row.hMax, gr()) * H;
        blades.push({
          x: x, h: h, w: 2.2 + h * 0.022,
          bend: (gr() - 0.4) * h * 0.35,
          ph: gr() * 6.28,
          col: row.col[Math.floor(gr() * row.col.length)]
        });
      }
    });

    return {
      blades: blades,
      m: m,
      k: Math.max(0.6, Math.min(1.4, m / 900)),
      sun: sun,
      py: py,
      cell: cell,
      wires: wires,
      nodes: nodes,
      net: net,
      bokeh: bokeh,
      clouds: [
        { x: 0.3, y: 0.42, s: 300, a: 0.3, sp: 7 },
        { x: 0.72, y: 0.08, s: 380, a: 0.26, sp: 5 },
        { x: 0.55, y: 0.3, s: 240, a: 0.2, sp: 9 },
        { x: 0.04, y: 0.78, s: 460, a: 0.2, sp: 3 },
        { x: 0.92, y: 0.9, s: 420, a: 0.24, sp: 4 }
      ]
    };
  }

  // Lattice tower (legs, braces, rungs, cross arms, insulators)
  function drawLattice(ctx, g, lw) {
    var n = g.n, i, sd;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.strokeStyle = 'rgba(236, 248, 255, 0.92)';
    ctx.lineWidth = lw * 1.7;
    [-1, 1].forEach(function (side) {
      ctx.beginPath();
      for (i = 0; i <= n; i++) {
        var b = g.hgt * i / n;
        var p = at(g.o, side * hwAt(g, b), b, g.u, g.v);
        if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y);
      }
      ctx.stroke();
    });

    ctx.strokeStyle = 'rgba(225, 242, 255, 0.7)';
    ctx.lineWidth = lw * 0.9;
    ctx.beginPath();
    for (i = 0; i < n; i++) {
      var b0 = g.hgt * i / n, b1 = g.hgt * (i + 1) / n;
      var l0 = at(g.o, -hwAt(g, b0), b0, g.u, g.v), r0 = at(g.o, hwAt(g, b0), b0, g.u, g.v);
      var l1 = at(g.o, -hwAt(g, b1), b1, g.u, g.v), r1 = at(g.o, hwAt(g, b1), b1, g.u, g.v);
      ctx.moveTo(l0.x, l0.y); ctx.lineTo(r1.x, r1.y);
      ctx.moveTo(r0.x, r0.y); ctx.lineTo(l1.x, l1.y);
      ctx.moveTo(l0.x, l0.y); ctx.lineTo(r0.x, r0.y);
    }
    ctx.stroke();

    g.arms.forEach(function (a) {
      var bA = g.hgt * a.h, A = hwAt(g, bA) * a.k, bS = bA - g.hgt * 0.035, seg = 8, s, q;
      ctx.lineWidth = lw * 1.2;
      ctx.strokeStyle = 'rgba(240, 250, 255, 0.95)';
      ctx.beginPath();
      q = at(g.o, -A, bA, g.u, g.v); ctx.moveTo(q.x, q.y);
      q = at(g.o, A, bA, g.u, g.v); ctx.lineTo(q.x, q.y);
      q = at(g.o, -A * 0.92, bS, g.u, g.v); ctx.moveTo(q.x, q.y);
      q = at(g.o, A * 0.92, bS, g.u, g.v); ctx.lineTo(q.x, q.y);
      for (s = 0; s < seg; s++) {
        var x0 = lerp(-A, A, s / seg), x1 = lerp(-A, A, (s + 1) / seg);
        var a0 = at(g.o, x0, bA, g.u, g.v), a1 = at(g.o, x1, bS, g.u, g.v);
        var a2 = at(g.o, x0, bS, g.u, g.v), a3 = at(g.o, x1, bA, g.u, g.v);
        ctx.moveTo(a0.x, a0.y); ctx.lineTo(a1.x, a1.y);
        ctx.moveTo(a2.x, a2.y); ctx.lineTo(a3.x, a3.y);
      }
      ctx.stroke();

      ctx.lineWidth = lw * 0.9;
      ctx.strokeStyle = 'rgba(235, 248, 255, 0.9)';
      [-1, 1].forEach(function (side) {
        sd = side;
        var top = at(g.o, sd * A * 0.94, bS, g.u, g.v);
        var low = at(g.o, sd * A * 0.94, bS - g.hgt * 0.055, g.u, g.v);
        ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.lineTo(low.x, low.y); ctx.stroke();
        ctx.beginPath(); ctx.arc(low.x, low.y, lw * 1.4, 0, Math.PI * 2);
        ctx.fillStyle = '#f2fbff'; ctx.fill();
      });
    });
  }

  // Sector antenna panels on the cell tower
  function drawPanels(ctx, g, lw) {
    [0.6, 0.72, 0.84].forEach(function (h) {
      var b = g.hgt * h;
      [-1, 1].forEach(function (sd) {
        var c = at(g.o, sd * (hwAt(g, b) + 10 * lw), b, g.u, g.v);
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(g.th);
        var gr = ctx.createLinearGradient(-4, 0, 4, 0);
        gr.addColorStop(0, '#ffffff');
        gr.addColorStop(1, '#9fd6ff');
        ctx.fillStyle = gr;
        ctx.fillRect(-4, -14, 8, 28);
        ctx.restore();
      });
    });
  }

  global.LandingScene = {
    DEG: DEG, rng: rng, lerp: lerp, pt: pt, glow: glow,
    build: build, drawLattice: drawLattice, drawPanels: drawPanels
  };
})(window);
