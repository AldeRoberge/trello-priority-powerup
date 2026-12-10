/* Landing story: an 8 second, time-driven scene. draw(t) is a pure function of t, so replay,
   reduced motion and resize all reuse it. The 2D canvas is about 192x108 logical pixels. */
(function () {
  'use strict';

  var DURATION = 8;
  var doc = document;
  var body = doc.body;
  var pix = doc.getElementById('pix');
  var ctx = pix.getContext('2d');
  var sky = window.LandingSky ? window.LandingSky.init(doc.getElementById('sky')) : null;
  if (!sky) body.classList.add('no-gl');

  var nav = navigator;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Weak devices keep the final picture but stop animating it.
  var lowEnd = (nav.deviceMemory && nav.deviceMemory <= 4) ||
    (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) ||
    (nav.connection && nav.connection.saveData);

  var PAL = {
    w: '#ffffff', b: '#4DA3FF', o: '#FFB454', r: '#FF5A5A', d: '#A52A3A',
    k: '#161B22', g: '#3DDC84', n: '#1F2A3A', y: '#FFD23F'
  };

  function sprite(rows) {
    var c = doc.createElement('canvas');
    c.width = rows[0].length;
    c.height = rows.length;
    var x = c.getContext('2d');
    rows.forEach(function (row, j) {
      for (var i = 0; i < row.length; i++) {
        var col = PAL[row[i]];
        if (col) { x.fillStyle = col; x.fillRect(i, j, 1, 1); }
      }
    });
    return c;
  }

  var SHIP = sprite(['....w....', '...www...', '...wbw...', '..wwbww..', '..wbbbw..', '..wwwww..', '.bwwwwwb.', 'bbwwwwwbb', 'b..www..b']);
  var CARD = sprite(['wwwwwww', 'wbbbbww', 'wwwwwww', 'wnnnwww', 'wwwwwww']);
  var BLOCK = sprite(['rrrrrrrrr', 'rrrrrrrrr', 'rrwwrwwrr', 'rrwwrwwrr', 'rrwwrwwrr', 'rrwwrwwrr', 'rrwwrwwrr', 'rrrrrrrrr', 'rrrrrrrrr']);
  var BUG = sprite(['d.......d', '.d.rrr.d.', '..rrrrr..', 'ddrkrkrdd', '..rrrrr..', '.d.rrr.d.', 'd.......d']);
  var CHECK = sprite(['ggggggggg', 'ggggggggg', 'gggggggwg', 'ggggggwwg', 'gwgggwwgg', 'gwwgwwggg', 'ggwwwgggg', 'gggwggggg', 'ggggggggg']);
  // Orbiting things: three views, then the four promises.
  var ORBIT = [
    sprite(['nnnnnnnnnnnnn', 'nbbbnbbbnbbbn', 'nnnnnnnnnnnnn', 'nwwwnwwwnwwwn', 'nwwwnnnnnwwwn', 'nnnnnwwwnwwwn', 'nwwwnwwwnnnnn', 'nwwwnnnnnnnnn', 'nnnnnnnnnnnnn']),
    sprite(['....y....', '...yyg...', '...yygg..', '..yy.gg..', '..yy.ggg.', '.yy...gg.', '.bbbbbbbb', '..bbbbbb.']),
    sprite(['nnnnnnnnnnnnn', 'nbbbbnnnnnnnn', 'nnnnnnnnnnnnn', 'nnnwwwwwnnnnn', 'nnnnnnnnnnnnn', 'nnnnnnoooonnn', 'nnnnnnnnnnnnn', 'nnnnnnnnbbbbn', 'nnnnnnnnnnnnn']),
    sprite(['..w...w..', '.w.....w.', 'w.......w', '.w.....w.', '..w...w..']),
    sprite(['nrrrrrrrrrrrn', 'nrrrrrrrrrrrn', 'nwnwnwnwnwnwn', 'nnnnnnnnnnnnn', 'nwnwnbnwnwnwn', 'nnnnnnnnnnnnn', 'nwnwnwnwnwnwn', 'nnnnnnnnnnnnn']),
    sprite(['.www.....', 'w...w....', 'w..wwww..', 'w.w.w..w.', '.www...w.', '...w...w.', '....www..']),
    sprite(['bbbbbbb', 'bwwwwwb', 'bwgwgwb', 'bwwgwwb', '.bwwwb.', '..bwb..', '...b...'])
  ];
  var RAINBOW = ['#FF5A5A', '#FFB454', '#FFD23F', '#3DDC84', '#4DA3FF', '#B07CFF'];

  var W = 0, H = 0, LW = 192, LH = 108, cx = 96, cy = 54, scale = 4;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function lerp(a, b, e) { return a + (b - a) * e; }
  function easeOut(e) { return 1 - Math.pow(1 - e, 3); }
  function easeInOut(e) { return e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2; }
  function easeBack(e) { var c = 1.70158; return 1 + (c + 1) * Math.pow(e - 1, 3) + c * Math.pow(e - 1, 2); }
  function smooth(a, b, v) { var e = clamp((v - a) / (b - a)); return e * e * (3 - 2 * e); }

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    if (W >= H) {
      LH = 108;
      LW = Math.min(256, Math.round(108 * W / H));
    } else {
      LW = 96;
      LH = Math.min(220, Math.round(96 * H / W));
    }
    pix.width = LW;
    pix.height = LH;
    ctx.imageSmoothingEnabled = false;
    cx = Math.floor(LW / 2);
    cy = Math.floor(LH / 2);
    scale = W / LW;
  }

  function img(s, x, y, alpha) {
    if (alpha <= 0) return;
    ctx.globalAlpha = alpha > 1 ? 1 : alpha;
    ctx.drawImage(s, Math.round(x), Math.round(y));
    ctx.globalAlpha = 1;
  }

  function shipY(t) {
    if (t < 1.4) return lerp(LH + 8, cy + 18, easeOut(clamp(t / 1.4)));
    if (t < 3.5) return cy + 18 + (t > 2.3 && t < 2.5 ? 1 : 0);
    return lerp(cy + 18, cy - 4, easeInOut(clamp((t - 3.5) / 0.6)));
  }

  function orbitPos(i, t) {
    var a = (t - 3.5) * 1.1 + i * (Math.PI * 2 / ORBIT.length);
    var r = Math.min(LW * 0.42, 64) * (1 + (t > 5.5 ? Math.pow(clamp((t - 5.5) / 1.2), 2) * 1.2 : 0));
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.4, z: Math.sin(a) };
  }

  function drawWall(t) {
    var wallY = cy - 18;
    for (var i = 0; i < 7; i++) {
      var bx = cx + (i - 3) * 13 - 4;
      var by = lerp(-12, wallY, easeBack(clamp((t - 1.5 - i * 0.05) / 0.45)));
      var hit = 2.45 + Math.abs(i - 3) * 0.09;
      if (t < hit) {
        if (i % 2) img(BUG, bx + Math.round(Math.sin(t * 18 + i)), by + 1, 1);
        else img(BLOCK, bx, by, 1);
      } else if (t < hit + 0.08) {
        ctx.fillStyle = '#fff';
        ctx.fillRect(bx, by, 9, 9);
      } else {
        var rise = Math.max(0, t - 3) * 50;
        img(CHECK, bx, by - rise, 1 - clamp((t - 3) / 0.5));
        var life = (t - hit) / 0.4;
        if (life < 1) {
          ctx.globalAlpha = 1 - life;
          for (var j = 0; j < 6; j++) {
            ctx.fillStyle = RAINBOW[j];
            ctx.fillRect(Math.round(bx + 4 + Math.cos(j * 1.05 + i) * life * 14), Math.round(by + 4 + Math.sin(j * 1.05 + i) * life * 14), 1, 1);
          }
          ctx.globalAlpha = 1;
        }
      }
    }
    // The beam, then the shockwave along the wall.
    if (t > 2.3 && t < 2.85) {
      var top = t < 2.45 ? wallY + 9 : 0;
      var nose = shipY(t);
      ctx.globalAlpha = 1 - clamp((t - 2.6) / 0.25);
      var hue = Math.floor(t * 30);
      ctx.fillStyle = RAINBOW[hue % 6];
      ctx.fillRect(cx - 1, top, 1, nose - top);
      ctx.fillStyle = RAINBOW[(hue + 3) % 6];
      ctx.fillRect(cx + 1, top, 1, nose - top);
      ctx.fillStyle = '#fff';
      ctx.fillRect(cx, top, 1, nose - top);
      if (t > 2.45) {
        var half = Math.min(44, (t - 2.45) / 0.09 * 13);
        ctx.fillRect(cx - half, wallY + 4, half * 2 + 1, 1);
      }
      ctx.globalAlpha = 1;
    }
  }

  function draw(t) {
    ctx.clearRect(0, 0, LW, LH);
    var sy = shipY(t);
    var i, p;

    // Task cards towed behind the ship, then released into orbit.
    for (i = 0; i < 5 && t < 4.3; i++) {
      var tx = cx - 3 + Math.round(Math.sin(t * 4 + i * 1.3) * 1.5);
      var ty = shipY(t - 0.08 * (i + 1)) + 13 + i * 7;
      var go = easeInOut(clamp((t - 3.5 - i * 0.05) / 0.5));
      if (go > 0) { p = orbitPos(i, t); tx = lerp(tx, p.x - 3, go); ty = lerp(ty, p.y - 2, go); }
      img(CARD, tx, ty, 1 - go);
    }

    if (t > 1.5 && t < 3.6) drawWall(t);

    var orbiting = t > 3.6;
    if (orbiting) {
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (i = 0; i < 48; i++) {
        var a = i * Math.PI / 24;
        var r = Math.min(LW * 0.42, 64);
        ctx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.4), 1, 1);
      }
      for (i = 0; i < ORBIT.length; i++) {
        p = orbitPos(i, t);
        if (p.z < 0) img(ORBIT[i], p.x - ORBIT[i].width / 2, p.y - ORBIT[i].height / 2, clamp((t - 3.6 - i * 0.08) / 0.4));
      }
    }

    img(SHIP, cx - 4, sy, 1);
    if (t < 4.1) {
      ctx.fillStyle = PAL.o;
      ctx.fillRect(cx - 1, sy + 9, 3, 1);
      ctx.fillRect(cx, sy + 10, 1, 1 + (Math.floor(t * 12) % 2) * 2);
    }

    if (orbiting) {
      for (i = 0; i < ORBIT.length; i++) {
        p = orbitPos(i, t);
        if (p.z >= 0) img(ORBIT[i], p.x - ORBIT[i].width / 2, p.y - ORBIT[i].height / 2, clamp((t - 3.6 - i * 0.08) / 0.4));
      }
    }
  }

  var quality = 1; // rendered pixels per CSS pixel for the final scene
  var scene = '';

  function render(t, clock) {
    var s = t < 1.5 ? '1' : t < 3.5 ? '2' : t < 5.6 ? '3' : t < 6.4 ? '3x' : '4';
    if (s !== scene) { scene = s; body.setAttribute('data-scene', s); }
    var gone = smooth(5.6, 6.6, t);
    pix.style.opacity = String(1 - gone);
    if (gone < 1) draw(t);
    if (sky) {
      var e = easeInOut(clamp((t - 5.5) / 1.8));
      // Pixel size shrinks geometrically, so the picture sharpens at a steady pace.
      var pixel = Math.exp(lerp(Math.log(scale), Math.log(1 / quality), e));
      sky.render(W, H, pixel, clock, smooth(5.5, 7.6, t), e < 1 ? lerp(5, 48, e * e) : 0);
    }
  }

  var raf = 0, start = 0, last = 0, t = 0, slow = 0;

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < 30) return; // 30 fps is plenty for pixel art and calm water
    var dt = now - last;
    last = now;
    t = Math.min(DURATION, (now - start) / 1000);
    render(t, (now - start) / 1000);
    if (t >= DURATION) {
      // Drop the resolution when frames arrive late.
      slow = dt > 50 ? slow + 1 : 0;
      if (slow > 8 && quality > 0.34) { quality *= 0.7; slow = 0; }
      if (lowEnd || !sky) stop();
    }
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function play(from) {
    stop();
    start = performance.now() - from * 1000;
    last = 0;
    raf = requestAnimationFrame(frame);
  }

  function still() {
    t = DURATION;
    render(DURATION, DURATION);
  }

  resize();
  window.addEventListener('resize', function () {
    resize();
    if (!raf) render(t, t);
  });
  doc.addEventListener('visibilitychange', function () {
    if (doc.hidden) stop();
    else if (!reduce && !(t >= DURATION && (lowEnd || !sky))) play(t);
  });
  doc.getElementById('replay').addEventListener('click', function () { play(0); });

  if (reduce) still();
  else play(0);
})();
