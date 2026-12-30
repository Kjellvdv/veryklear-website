// The short animations inside an artikel: <figure class="explainer"><video …>. They play
// without sound while they're in view and load only then. A visitor who pauses one keeps it
// paused, and with reduced motion nothing starts by itself. The controls always work.
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

document.querySelectorAll('.explainer video').forEach((video) => {
  if (still) return;
  let ours = false; // did we pause it, or did the visitor?
  let stopped = false;
  video.addEventListener('pause', () => { if (!ours && !video.ended) stopped = true; ours = false; });
  video.addEventListener('play', () => { stopped = false; });
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !stopped) video.play().catch(() => {});
    else if (!e.isIntersecting && !video.paused) { ours = true; video.pause(); }
  }, { threshold: 0.5 }).observe(video);
});
