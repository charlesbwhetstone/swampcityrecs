// Lightweight drifting starfield — parallax stars scrolling left, like the game.
    // Wrapped in try/catch: this is purely decorative, and an error here (canvas
    // unavailable, an unusual browser environment, etc.) should not be able to
    // take down the reveal-on-scroll, video, or menu scripts that follow it in
    // this same file.
    try {
    (function () {
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) return;
      var c = document.getElementById('stars');
      var ctx = c.getContext('2d');
      var stars = [];
      function size() { c.width = innerWidth; c.height = innerHeight; }
      function seed() {
        stars = [];
        var n = Math.min(160, Math.floor(innerWidth * innerHeight / 9000));
        for (var i = 0; i < n; i++) {
          stars.push({
            x: Math.random() * c.width,
            y: Math.random() * c.height,
            z: Math.random() * 0.8 + 0.2,
          });
        }
      }
      function tick() {
        ctx.clearRect(0, 0, c.width, c.height);
        for (var i = 0; i < stars.length; i++) {
          var s = stars[i];
          s.x -= s.z * 0.45;
          if (s.x < 0) { s.x = c.width; s.y = Math.random() * c.height; }
          ctx.globalAlpha = s.z;
          ctx.fillStyle = s.z > 0.75 ? '#7df9ff' : '#cfeee9';
          ctx.fillRect(s.x, s.y, s.z * 2, s.z * 2);
        }
        requestAnimationFrame(tick);
      }
      size(); seed(); tick();
      addEventListener('resize', function () { size(); seed(); });
    })();
    } catch (e) {}

// Content stays visible and videos use native controls, including when scripts
// are blocked or reduced motion is requested. Playback is always user-initiated.

// Mobile nav menu: toggles the nav-links panel on small screens, where it is
// otherwise unreachable now that the site has grown from one page to four.
(function () {
  var b = document.getElementById('menuBtn'), p = document.getElementById('navLinks');
  if (!b || !p) return;
  function close() { p.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); }
  b.addEventListener('click', function (e) {
    e.stopPropagation();
    var isOpen = p.classList.toggle('open');
    b.setAttribute('aria-expanded', String(isOpen));
  });
  document.addEventListener('click', function (e) {
    if (p.classList.contains('open') && !p.contains(e.target) && e.target !== b) close();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && p.classList.contains('open')) {
      close();
      b.focus();
    }
  });
  // Close after choosing a link, so the panel doesn't stay open on the next page.
  p.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', close); });
  // Only collapse the fallback navigation after its controls are working.
  b.closest('nav').classList.add('menu-ready');
})();
