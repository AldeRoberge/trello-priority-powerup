/* Journey scene, sea and frame: the cable on the seabed with its data dashes and repeaters, water bubbles
   carried by every packet, surface waves, fish, rain, petals, storm flashes, and the draw order of a frame. */
(function () {
  'use strict';
  var J = window.Journey, TAU = J.TAU;

  J.newState = function (L, T, bg, spr) {
    var r = J.rng(99), i, S = {
      L: L, T: T, bg: bg, planetSpr: spr, en: { sky: [], sea: [], n: [], pyl: [] }, ev: [], fired: {},
      bub: [], pops: [], fish: [], rain: [], petal: [], tw: [], lastBeat: -1
    };
    for (i = 0; i < 40; i++) S.tw.push({ x: r() * L.W, y: r() * L.hz * 0.85, ph: r() * TAU });
    for (i = 0; i < (T.fish || 0); i++) S.fish.push({ x: (L.slope1 || 0) + r() * (L.W - (L.slope1 || 0)), y: L.hz + (0.2 + r() * 0.6) * (L.seabed - L.hz), v: (14 + r() * 26) * (r() < 0.5 ? -1 : 1), sz: 0.7 + r() * 0.8, ph: r() * TAU, hue: r() });
    for (i = 0; i < (T.storm ? 90 : 0); i++) S.rain.push({ x: r() * L.W, y: r() * L.hz, v: 500 + r() * 400 });
    for (i = 0; i < (T.petals || 0); i++) S.petal.push({ x: r() * L.W, y: r() * L.hz, v: 12 + r() * 22, ph: r() * TAU, hue: r() });
    S.onArrive = function (nm, j) {
      if (nm !== 'sea' || j < 3 || j > 6 || !L.reps.length) return;
      var p = j < 6 ? L.reps[j - 3] : L.repEnd;
      burst(S, p, Math.round((6 + Math.random() * 6) * T.bubbles), 1.3);
    };
    return S;
  };

  function burst(S, p, n, big) {
    var k = S.L.k;
    for (var i = 0; i < n; i++) {
      if (S.bub.length > 260) S.bub.shift();
      S.bub.push({ top: p.top, x: p.x + (Math.random() - 0.5) * 16 * k, y: p.y - Math.random() * 6 * k, r: (2 + Math.random() * 5 * big) * k * (p.s || 1), vy: (22 + Math.random() * 38), ph: Math.random() * TAU, wob: 4 + Math.random() * 9, hue: Math.random() });
    }
  }

  // Physics: bubbles rise, rain falls, fish swim. One burst of bubbles on every beat.
  J.step = function (S, dt, B, list) {
    var L = S.L, T = S.T, bi = Math.floor(B), i;
    if (bi !== S.lastBeat && L.floorPts.length) { S.lastBeat = bi; burst(S, L.floorPts[(Math.random() * L.floorPts.length) | 0], Math.max(1, Math.round(2 * T.bubbles)), 0.8); }
    list.forEach(function (p) {
      if (p.nm !== 'sea' || p.hop < 3 || p.hop > 5) return;
      var h = J.pointAt(p.R.path, p.s); if (L.surf) h.top = L.surf(h);
      if (h.x > (L.slope1 || 0) && Math.random() < 0.7 * T.bubbles * dt * 30) burst(S, h, 1, 0.6);
    });
    for (i = S.bub.length - 1; i >= 0; i--) {
      var b = S.bub[i];
      b.y -= b.vy * dt; b.vy += 5 * dt;
      if (b.y < (b.top || L.hz) + 2) { S.pops.push({ x: b.x, y: b.top || L.hz, a: 0, r: b.r }); S.bub.splice(i, 1); }
    }
    for (i = S.pops.length - 1; i >= 0; i--) { S.pops[i].a += dt / 0.7; if (S.pops[i].a >= 1) S.pops.splice(i, 1); }
    S.fish.forEach(function (f) { f.x += f.v * dt; if (f.x > L.W + 40) f.x = L.slope1 - 30; if (f.x < L.slope1 - 30) f.x = L.W + 40; });
    S.rain.forEach(function (r) { r.y += r.v * dt; r.x -= r.v * 0.25 * dt; if (r.y > L.hz) { r.y = -10; r.x = Math.random() * (L.W + 200); } });
    S.petal.forEach(function (p) { p.y += p.v * dt; p.x += Math.sin(p.ph + p.y * 0.01) * 14 * dt; if (p.y > L.hz) { p.y = -10; p.x = Math.random() * L.W; } });
  };

  function drawSurface(ctx, S, t) {
    var L = S.L, T = S.T, k = L.k, x, amp = (T.storm ? 2.6 : 1) * k;
    [[0.6, 1.8, 0], [0.25, 1, 5 * k]].forEach(function (w) {
      ctx.beginPath();
      for (x = L.slope0; x <= L.W + 10; x += 8) {
        var y = L.hz + w[2] + (Math.sin(x * 0.02 + t * 1.4) * 2.5 + Math.sin(x * 0.05 - t * 2.1) * 1.5) * amp;
        if (x > L.slope0) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.strokeStyle = 'rgba(255,255,255,' + w[0] + ')'; ctx.lineWidth = w[1] * k; ctx.stroke();
    });
    S.pops.forEach(function (p) {
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.7 * (1 - p.a)).toFixed(2) + ')'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(p.x, (p.y || L.hz) + 2, (3 + 16 * p.a) * k, (1 + 3 * p.a) * k, 0, 0, TAU); ctx.stroke();
    });
  }

  function drawCable(ctx, S, t) {
    var L = S.L, T = S.T, k = L.k, en = S.en;
    function path() { ctx.beginPath(); L.cable.forEach(function (p, i) { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    path(); ctx.strokeStyle = 'rgba(4,10,26,0.88)'; ctx.lineWidth = 7.5 * k; ctx.stroke();
    ctx.strokeStyle = 'rgba(' + T.line + ',0.4)'; ctx.lineWidth = 2.6 * k; ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    ctx.setLineDash([2 * k, 14 * k]); ctx.lineDashOffset = -t * 50 * k;
    ctx.strokeStyle = J.irid(T, t * 0.1, 0.85); ctx.lineWidth = 2.4 * k; ctx.stroke(); ctx.setLineDash([]);
    ctx.globalCompositeOperation = 'source-over';
    L.reps.forEach(function (p, i) {
      var e = en.sea[3 + i];
      J.glow(ctx, p.x, p.y, (18 + 40 * e) * k, [[0, J.irid(T, t * 0.1 + i * 0.2, 0.25 + 0.6 * e)], [1, J.irid(T, 0.5, 0)]]);
      ctx.fillStyle = 'rgba(' + T.line + ',0.95)'; J.rr(ctx, p.x - 9 * k, p.y - 6 * k, 18 * k, 12 * k, 5 * k); ctx.fill();
      ctx.fillStyle = J.irid(T, i * 0.3 + t * 0.2, 0.6 + 0.4 * e); ctx.fillRect(p.x - 4 * k, p.y - 2 * k, 8 * k, 4 * k);
    });
  }

  function drawBubbles(ctx, S, t) {
    var T = S.T;
    ctx.globalCompositeOperation = 'lighter';
    S.bub.forEach(function (b) {
      var x = b.x + Math.sin(t * 1.6 + b.ph) * b.wob, y = b.y;
      ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.arc(x, y, b.r, 0, TAU); ctx.fill();
      ctx.strokeStyle = J.irid(T, b.hue + t * 0.15, 0.8); ctx.lineWidth = 1.3; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(x - b.r * 0.35, y - b.r * 0.35, Math.max(0.6, b.r * 0.2), 0, TAU); ctx.fill();
    });
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawFish(ctx, S, t, B) {
    var T = S.T, k = S.L.k;
    S.fish.forEach(function (f) {
      var dir = f.v > 0 ? 1 : -1, s = f.sz * k * 9, tail = Math.sin(B * Math.PI + f.ph) * 0.5;
      ctx.save(); ctx.translate(f.x, f.y + Math.sin(t + f.ph) * 4 * k); ctx.scale(dir, 1);
      ctx.fillStyle = J.irid(T, f.hue + t * 0.05, 0.85);
      ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.5, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-s * 0.8, 0); ctx.lineTo(-s * 1.7, -s * (0.55 + tail)); ctx.lineTo(-s * 1.7, s * (0.55 - tail)); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(s * 0.5, -s * 0.1, s * 0.12, 0, TAU); ctx.fill();
      ctx.restore();
    });
  }

  function drawSky(ctx, S, t, B) {
    var L = S.L, T = S.T, k = L.k, kick = Math.exp(-(B % 1) * 5), i;
    ctx.globalCompositeOperation = 'lighter';
    S.tw.forEach(function (s, n) {
      if (!T.stars) return;
      var a = 0.2 + 0.6 * Math.max(0, Math.sin(t * 1.3 + s.ph));
      ctx.fillStyle = 'rgba(255,255,255,' + a.toFixed(2) + ')'; ctx.fillRect(s.x - 1, s.y - 1, 2, 2);
      if (a > 0.7) { ctx.fillRect(s.x - 5, s.y - 0.5, 10, 1); ctx.fillRect(s.x - 0.5, s.y - 5, 1, 10); }
    });
    if (T.sun) J.glow(ctx, T.sun.x * L.W, T.sun.y * L.H, L.m * T.sun.r * (0.5 + 0.12 * kick), [[0, 'rgba(' + T.sun.c + ',' + (0.25 * kick).toFixed(2) + ')'], [1, 'rgba(' + T.sun.c + ',0)']]);
    if (T.storm && J.hash(Math.floor(B), 3) > 0.55) {
      ctx.fillStyle = 'rgba(200,220,255,' + (0.2 * kick).toFixed(3) + ')'; ctx.fillRect(0, 0, L.W, L.H);
      var bx = (0.3 + 0.6 * J.hash(Math.floor(B), 8)) * L.W;
      J.bolt(ctx, bx, 0, bx + (J.hash(Math.floor(B), 9) - 0.5) * 200 * k, L.hz * 0.95, 46 * k, 16, Math.floor(B * 4));
      ctx.strokeStyle = 'rgba(220,235,255,' + kick.toFixed(2) + ')'; ctx.lineWidth = 3 * k; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,' + kick.toFixed(2) + ')'; ctx.lineWidth = 1.2 * k; ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    if (S.rain.length) {
      ctx.strokeStyle = 'rgba(210,230,255,0.28)'; ctx.lineWidth = 1; ctx.beginPath();
      S.rain.forEach(function (r) { ctx.moveTo(r.x, r.y); ctx.lineTo(r.x + 5, r.y - 16); });
      ctx.stroke();
    }
    S.petal.forEach(function (p) {
      ctx.fillStyle = J.irid(T, p.hue + t * 0.05, 0.8);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ph + t * 0.8);
      ctx.beginPath(); ctx.ellipse(0, 0, 6 * k, 2.6 * k, 0, 0, TAU); ctx.fill(); ctx.restore();
    });
  }

  J.drawBubbles = drawBubbles; J.drawFish = drawFish;
  J.renderPanorama = function (ctx, S, t, B, list) {
    var L = S.L, T = S.T, en = S.en, bp = Math.floor(B) + J.ease(B % 1), i;
    ctx.drawImage(S.bg, 0, 0, L.W, L.H);
    drawSky(ctx, S, t, B);
    J.drawLinks(ctx, S, t);
    J.drawPlanet(ctx, S, bp, t, en.sky[7], en.sea[7]);
    L.sats.forEach(function (s, n) { J.drawSat(ctx, S, s, n, en.sky[3 + n], t, bp); });
    if (S.hook) S.hook(ctx, t);
    drawSurface(ctx, S, t);
    drawFish(ctx, S, t, B);
    drawCable(ctx, S, t);
    J.drawPlatform(ctx, S, bp, en.sea[6], t);
    J.drawPylon(ctx, L.tower, S, bp, en.n[1], t);
    L.pylons.forEach(function (p, n) { J.drawPylon(ctx, p, S, bp, en.pyl[n], t); });
    J.drawPhaseWires(ctx, S, bp, t);
    J.drawHub(ctx, S, bp, en.n[2], t);
    J.drawPhone(ctx, S, bp, en.n[0], t);
    drawBubbles(ctx, S, t);
    J.drawPackets(ctx, S, list, t);
    J.drawEvents(ctx, S, t);
    if (L.noVig) return;
    var vg = ctx.createRadialGradient(L.W / 2, L.H / 2, L.m * 0.5, L.W / 2, L.H / 2, Math.max(L.W, L.H) * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,10,' + T.vig + ')');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, L.W, L.H);
  };
  J.scenes = J.scenes || {};
  J.scenes.panorama = { build: J.build, paint: J.paintBg, render: J.renderPanorama };
})();
