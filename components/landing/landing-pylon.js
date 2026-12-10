/* Landing sky: four stacked 2D canvases. Sky and structures are static and drawn once per resize;
   only the motion layer (clouds, bokeh, satellite) and the pulse layer repaint each frame. */
(function () {
  'use strict';

  var K = window.LandingScene;
  var DEG = K.DEG, rng = K.rng, lerp = K.lerp, pt = K.pt, glow = K.glow;
  var drawLattice = K.drawLattice, drawPanels = K.drawPanels;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var NAMES = ['sky', 'motion', 'struct', 'pulse'];
  var L = {};
  NAMES.forEach(function (n) {
    var c = document.getElementById('c-' + n);
    L[n] = { c: c, ctx: c.getContext('2d') };
  });

  var W = 0, H = 0, DPR = 1, S = null, raf = 0, resizeRaf = 0, running = false;

  // Sun, flare and sky. Static, drawn once per resize.
  function drawSky() {
    var ctx = L.sky.ctx, m = S.m, sun = S.sun, i;
    ctx.clearRect(0, 0, W, H);

    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0a3fd0');
    sky.addColorStop(0.55, '#1d6fe4');
    sky.addColorStop(1, '#39a8ff');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    glow(ctx, sun.x, sun.y, m * 0.9, [
      [0, 'rgba(255, 255, 255, 0.8)'], [0.12, 'rgba(214, 242, 255, 0.45)'],
      [0.4, 'rgba(90, 180, 255, 0.14)'], [1, 'rgba(60, 160, 255, 0)']
    ]);

    // Star-shaped spikes
    for (i = 0; i < 12; i++) {
      var a = (i * 30 + 7) * DEG;
      var len = m * (i % 2 ? 0.16 : 0.3) * (0.8 + 0.4 * (((i * 37) % 5) / 4));
      var dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx;
      var w = i % 2 ? 2 : 4;
      var tx = sun.x + dx * len, ty = sun.y + dy * len;
      var sg = ctx.createLinearGradient(sun.x, sun.y, tx, ty);
      sg.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
      sg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(sun.x + px * w, sun.y + py * w);
      ctx.lineTo(tx, ty);
      ctx.lineTo(sun.x - px * w, sun.y - py * w);
      ctx.closePath();
      ctx.fill();
    }

    // Anamorphic streak
    var st = ctx.createLinearGradient(sun.x - m * 1.1, 0, sun.x + m * 1.1, 0);
    st.addColorStop(0, 'rgba(255, 255, 255, 0)');
    st.addColorStop(0.5, 'rgba(255, 255, 255, 0.75)');
    st.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = st;
    ctx.fillRect(sun.x - m * 1.1, sun.y - 1.5, m * 2.2, 3);

    glow(ctx, sun.x, sun.y, m * 0.08, [
      [0, '#ffffff'], [0.5, 'rgba(255, 255, 255, 0.95)'], [1, 'rgba(255, 255, 255, 0)']
    ]);

    // Ghost reflections along the sun to centre axis
    var cx = W / 2, cy = H / 2;
    var ghosts = [
      [0.45, 0.035, 'rgba(150, 255, 210, 0.2)'], [0.7, 0.06, 'rgba(255, 210, 140, 0.16)'],
      [1, 0.02, 'rgba(190, 160, 255, 0.2)'], [1.25, 0.09, 'rgba(120, 230, 255, 0.14)'],
      [1.5, 0.05, 'rgba(255, 255, 255, 0.14)']
    ];
    ghosts.forEach(function (gh) {
      glow(ctx, sun.x + (cx - sun.x) * gh[0], sun.y + (cy - sun.y) * gh[0], m * gh[1],
        [[0, gh[2]], [0.7, gh[2]], [1, 'rgba(255, 255, 255, 0)']]);
    });

    // Halftone dots fading in from the bottom
    var sp = 11, top = H * 0.5;
    ctx.fillStyle = '#ffffff';
    for (var y = top; y < H + sp; y += sp) {
      var k = Math.min(1, (y - top) / (H - top));
      var r = sp * 0.42 * Math.pow(k, 1.3);
      if (r < 0.35) continue;
      ctx.globalAlpha = 0.5 * Math.pow(k, 1.4);
      for (var x = ((y / sp) % 2) * sp * 0.5; x < W + sp; x += sp) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // White glow rising from the bottom left corner
    glow(ctx, 0, H * 1.02, Math.max(W, H) * 0.8, [
      [0, 'rgba(255, 255, 255, 1)'], [0.18, 'rgba(255, 255, 255, 0.85)'],
      [0.45, 'rgba(200, 236, 255, 0.35)'], [1, 'rgba(200, 236, 255, 0)']
    ]);
  }

  // Grass blade tips along the bottom edge
  function drawGrass(ctx, r) {
    var rows = [
      { hMin: 14, hMax: 44, step: 6, col: ['#2c8f22', '#3aa52c'] },
      { hMin: 30, hMax: 78, step: 9, col: ['#5fd23e', '#7de35a', '#4cc23a'] }
    ];
    ctx.globalAlpha = 0.92;
    rows.forEach(function (row) {
      for (var x = -6; x < W + 6; x += row.step * (0.6 + r() * 0.8)) {
        var h = lerp(row.hMin, row.hMax, r());
        var bend = (r() - 0.4) * row.hMax * 0.5;
        ctx.fillStyle = row.col[Math.floor(r() * row.col.length)];
        ctx.beginPath();
        ctx.moveTo(x - 2.6, H + 4);
        ctx.quadraticCurveTo(x - 1.2 + bend * 0.15, H + 4 - h * 0.55, x + bend, H - h);
        ctx.quadraticCurveTo(x + 1.6 + bend * 0.15, H + 4 - h * 0.5, x + 3.2, H + 4);
        ctx.closePath();
        ctx.fill();
      }
    });
    ctx.globalAlpha = 1;
  }

  // Structures and static line work
  function drawStruct() {
    var ctx = L.struct.ctx, lw = Math.max(0.9, Math.min(1.6, S.m / 700));
    ctx.clearRect(0, 0, W, H);

    // Mindmap curves and nodes
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(225, 245, 255, 0.22)';
    ctx.beginPath();
    S.net.forEach(function (e) {
      ctx.moveTo(e.p0.x, e.p0.y);
      ctx.quadraticCurveTo(e.c.x, e.c.y, e.p1.x, e.p1.y);
    });
    ctx.stroke();
    S.nodes.forEach(function (p) {
      glow(ctx, p.x, p.y, 14, [
        [0, 'rgba(255, 255, 255, 0.7)'], [0.3, 'rgba(220, 245, 255, 0.25)'], [1, 'rgba(220, 245, 255, 0)']
      ]);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Cell tower
    drawLattice(ctx, S.cell, lw * 0.8);
    drawPanels(ctx, S.cell, lw);

    // Pylon
    drawLattice(ctx, S.py, lw * 1.2);

    // Power lines
    ctx.lineCap = 'round';
    S.wires.forEach(function (e) {
      ctx.beginPath();
      ctx.moveTo(e.p0.x, e.p0.y);
      ctx.quadraticCurveTo(e.c.x, e.c.y, e.p1.x, e.p1.y);
      ctx.strokeStyle = 'rgba(180, 230, 255, 0.22)';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(236, 249, 255, 0.8)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    });

    drawGrass(ctx, rng(7));
  }

  function cloud(ctx, x, y, s, a) {
    var blobs = [[-0.5, 0, 0.45], [-0.15, -0.12, 0.55], [0.2, -0.05, 0.5], [0.55, 0.05, 0.4], [0, 0.1, 0.6]];
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.28);
    blobs.forEach(function (b) {
      var r = s * b[2], bx = b[0] * s, by = b[1] * s;
      var g = ctx.createRadialGradient(bx, by, 0, bx, by, r);
      g.addColorStop(0, 'rgba(255, 255, 255, ' + a + ')');
      g.addColorStop(0.5, 'rgba(255, 255, 255, ' + (a * 0.4).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  // Satellite crossing slowly, lower left to upper right
  function drawSat(ctx, t) {
    var p = (t * 0.02) % 1;
    var x = lerp(-0.08 * W, 1.08 * W, p), y = lerp(0.74 * H, 0.1 * H, p);
    var ang = Math.atan2(-0.64 * H, 1.16 * W);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.scale(S.k, S.k);
    ctx.fillStyle = 'rgba(240, 250, 255, 0.95)';
    ctx.fillRect(-5, -4, 10, 8);
    ctx.fillStyle = 'rgba(120, 190, 255, 0.95)';
    ctx.fillRect(-26, -3, 18, 6);
    ctx.fillRect(8, -3, 18, 6);
    if (Math.sin(t * 3.2) > 0.9) {
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -6, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  // Slow layers: sun halo, bokeh, clouds, satellite
  function drawMotion(t) {
    var ctx = L.motion.ctx, sun = S.sun;
    ctx.clearRect(0, 0, W, H);

    var R = S.m * 0.34 * (1 + 0.04 * Math.sin(t * 1.3));
    glow(ctx, sun.x, sun.y, R, [
      [0, 'rgba(255, 255, 255, 0.35)'], [0.3, 'rgba(220, 245, 255, 0.12)'], [1, 'rgba(200, 240, 255, 0)']
    ]);

    S.bokeh.forEach(function (b) {
      var x = b.x * W + Math.sin(t * 0.2 + b.ph) * 14;
      var y = ((b.y * H - t * b.sp) % H + H) % H;
      glow(ctx, x, y, b.r, [
        [0, 'rgba(230, 246, 255, 0.04)'], [0.82, 'rgba(230, 246, 255, 0.1)'],
        [0.93, 'rgba(255, 255, 255, 0.3)'], [1, 'rgba(255, 255, 255, 0)']
      ]);
    });

    S.clouds.forEach(function (c) {
      var s = c.s * S.k;
      var x = ((c.x * W + t * c.sp) % (W + 2 * s)) - s;
      cloud(ctx, x, c.y * H, s, c.a);
    });

    drawSat(ctx, t);
  }

  // Light pulses along power lines and mindmap curves
  function drawPulses(t) {
    var ctx = L.pulse.ctx, i;
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';

    S.wires.forEach(function (e) {
      var head = (t * e.speed + e.phase) % 1;
      var tail = Math.max(0, head - 0.22);
      var h = pt(e, head);
      ctx.beginPath();
      for (i = 0; i <= 16; i++) {
        var q = pt(e, tail + (head - tail) * i / 16);
        if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y);
      }
      ctx.shadowColor = '#9fe4ff';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = 'rgba(200, 240, 255, 0.35)';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(h.x, h.y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    });

    S.net.forEach(function (e) {
      var head = (t * e.speed + e.phase) % 1;
      var tail = Math.max(0, head - 0.3);
      ctx.beginPath();
      for (i = 0; i <= 12; i++) {
        var q = pt(e, tail + (head - tail) * i / 12);
        if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y);
      }
      ctx.shadowColor = '#7fe0ff';
      ctx.shadowBlur = 8;
      ctx.strokeStyle = 'rgba(200, 245, 255, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    });

    ctx.shadowBlur = 0;
    S.nodes.forEach(function (p, k) {
      var ph = (t * 0.3 + k * 0.137) % 1;
      ctx.strokeStyle = 'rgba(220, 248, 255, ' + (0.5 * (1 - ph)).toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3 + 20 * ph, 0, Math.PI * 2);
      ctx.stroke();
    });
  }

  function setup() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    NAMES.forEach(function (n) {
      L[n].c.width = Math.round(W * DPR);
      L[n].c.height = Math.round(H * DPR);
      L[n].ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    });
    S = K.build(W, H);
    drawSky();
    drawStruct();
    if (reduce.matches) {
      drawMotion(6);
      drawPulses(6);
    }
  }

  function frame(now) {
    if (!running) return;
    var t = now / 1000;
    drawMotion(t);
    drawPulses(t);
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running || reduce.matches || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  window.addEventListener('resize', function () {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(setup);
  });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else start();
  });

  reduce.addEventListener('change', function () {
    if (reduce.matches) {
      stop();
      drawMotion(6);
      drawPulses(6);
    } else {
      start();
    }
  });

  setup();
  start();
})();
