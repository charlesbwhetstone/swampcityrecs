// Scales each 1600x900 slide to the page width. Sets --s on #deck through the CSSOM,
// which the Content-Security-Policy allows. Without it the slides show at full size.
(function () {
  var deck = document.getElementById('deck');
  if (!deck) return;
  function fit() {
    deck.style.setProperty('--s', String(deck.clientWidth / 1600));
  }
  fit();
  if (window.ResizeObserver) new ResizeObserver(fit).observe(deck);
  window.addEventListener('resize', fit);
})();
