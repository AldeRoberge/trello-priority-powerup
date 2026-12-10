/* Landing story: 8 seconds from an overcast dawn to a clear day. render(t) depends only on t, so
   replay, reduced motion and resize all reuse it. */
(function () {
  'use strict';

  var DURATION = 8;
  var doc = document;
  var body = doc.body;
  var sky = window.LandingSky ? window.LandingSky.init(doc.getElementById('sky')) : null;
  if (!sky) body.classList.add('no-gl');

  var nav = navigator;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Weak devices keep the final picture but stop animating it.
  var lowEnd = (nav.deviceMemory && nav.deviceMemory <= 4) ||
    (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) ||
    (nav.connection && nav.connection.saveData);

  function smooth(a, b, v) {
    var e = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return e * e * (3 - 2 * e);
  }

  var quality = 1; // rendered pixels per CSS pixel
  var scene = '';

  function render(t, clock) {
    var s = t < 2.2 ? '1' : t < 4.4 ? '2' : t < 6.2 ? '3' : '4';
    if (s !== scene) { scene = s; body.setAttribute('data-scene', s); }
    if (sky) sky.render(window.innerWidth, window.innerHeight, quality, clock, smooth(0.6, 6.8, t));
  }

  var raf = 0, start = 0, last = 0, t = 0, slow = 0;

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < 30) return; // 30 fps is plenty for clouds and grass
    var dt = now - last;
    last = now;
    t = Math.min(DURATION, (now - start) / 1000);
    render(t, (now - start) / 1000);
    // Drop the resolution when frames arrive late.
    slow = dt > 50 && dt < 500 ? slow + 1 : 0;
    if (slow > 6 && quality > 0.34) { quality *= 0.7; slow = 0; }
    if (t >= DURATION && (lowEnd || !sky)) stop();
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

  window.addEventListener('resize', function () {
    if (!raf) render(t, t);
  });
  doc.addEventListener('visibilitychange', function () {
    if (doc.hidden) stop();
    else if (!reduce && !(t >= DURATION && (lowEnd || !sky))) play(t);
  });
  doc.getElementById('replay').addEventListener('click', function () { play(0); });

  if (reduce) { t = DURATION; render(t, t); }
  else play(0);
})();
