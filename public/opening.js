// Decides, before the first paint, whether the home page opens through the logo
// (src/components/LogoOpening.astro). A separate file loaded in <head>, because the
// site's content policy allows no inline script. It stores and sends nothing: whether
// someone comes from elsewhere follows from the referrer the browser already has.
(function () {
  var root = document.documentElement;
  var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  var from = document.referrer;
  if (from && from.indexOf(location.origin + '/') === 0) return;
  if (location.hash || (nav && nav.type !== 'navigate')) return;
  if (document.visibilityState !== 'visible' || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  root.classList.add('is-opening');
  var wake = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
  function done() {
    if (!root.classList.contains('is-opening')) return;
    root.classList.remove('is-opening');
    wake.forEach(function (t) { removeEventListener(t, done); });
    document.dispatchEvent(new Event('opened'));
  }
  // Whoever starts scrolling, tapping or typing doesn't have to wait for it.
  wake.forEach(function (t) { addEventListener(t, done, { passive: true }); });
  addEventListener('animationend', function (e) { if (e.animationName === 'opening-fade') done(); });
  setTimeout(done, 4000);
})();
