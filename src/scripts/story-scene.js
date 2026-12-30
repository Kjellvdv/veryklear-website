// Moves the notes of StoryScene.astro with the scroll: scattered at the start, each one
// lands in its row, and the page appears around them. Scrolling back undoes it.
// Without motion the finished page simply stands there (StoryScene.astro).
const scene = document.querySelector('[data-story]');
if (scene && !matchMedia('(prefers-reduced-motion:reduce)').matches) play(scene);

function play(scene) {
  scene.classList.add('is-live');
  const stage = scene.firstElementChild;
  const [before, after, veil, head] = ['.story-before', '.story-after', '.story-page > i', '.story-head'].map((s) => scene.querySelector(s));
  const notes = [...scene.querySelectorAll('dd')];
  const labels = [...scene.querySelectorAll('dt')];
  // Where each note starts, as [sideways, down, turn]: shares of the stage's width and
  // height away from its row. Tablets and phones get their own set, so no note hides another.
  const WIDE = [[-0.44, -0.18, -9], [0.05, -0.28, 7], [-0.38, 0.25, 6], [0.07, 0.06, -6], [-0.17, -0.31, 4], [-0.05, 0.13, -9]];
  const TABLET = [[-0.12, -0.05, -8], [0.46, -0.07, 7], [0.12, 0.0, 6], [0.44, 0.02, -6], [-0.1, 0.05, 4], [0.36, 0.08, -8]];
  const NARROW = [[-0.26, -0.1, -9], [0.03, -0.06, 7], [-0.24, -0.02, 6], [0.02, 0.02, -6], [-0.2, 0.05, 4], [-0.06, 0.07, -9]];
  const ease = (t) => { const x = Math.min(1, Math.max(0, t)); return x * x * x * (10 - 15 * x + 6 * x * x); };
  const mix = (a, b, t) => a + (b - a) * t;
  let frame = 0;
  let last = -1;

  function paint() {
    frame = 0;
    const r = scene.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.12 - r.top) / Math.max(1, (r.height - stage.offsetHeight) * 0.86)));
    const W = stage.clientWidth, H = stage.clientHeight, narrow = W <= 860;
    const size = `${p}|${W}|${H}`;
    if (size === last) return;
    last = size;
    const wide = Math.min(W, 1400);
    notes.forEach((n, i) => {
      const [x, y, turn] = (!narrow ? WIDE : W > 600 ? TABLET : NARROW)[i] ?? [0, 0, 0];
      const e = ease((p - 0.1 - i * 0.07) / 0.42), k = 1 - e;
      const dx = Math.max(x * wide, 12 - n.offsetLeft - (narrow ? 0 : wide));
      n.style.transform = `translate(${dx * k}px,${y * (narrow ? Math.min(H, 800) : H) * k - (narrow ? 0 : Math.sin(e * Math.PI) * 40)}px) rotate(${turn * k}deg) scale(${mix(narrow ? 0.95 : 1.08, 1, e)})`;
      n.style.background = `rgba(255,255,255,${1 - ease((e - 0.8) / 0.2)})`;
      n.style.boxShadow = k > 0.01 ? `0 ${16 * k}px ${34 * k}px -12px rgba(0,0,0,${0.6 * k})` : 'none';
      const from = n.firstElementChild;
      from.style.opacity = 1 - ease((e - 0.55) / 0.4);
      from.style.maxHeight = `${(1 - ease((e - 0.6) / 0.4)) * 22}px`;
      labels[i].style.opacity = ease((e - 0.75) / 0.25);
    });
    const page = ease((p - 0.34) / 0.3), swap = ease((p - 0.47) / 0.14);
    veil.style.opacity = 1 - page;
    head.style.opacity = page;
    before.style.opacity = 1 - ease((p - 0.38) / 0.12);
    after.style.opacity = swap;
    after.style.transform = `translateY(${(1 - swap) * 22}px)`;
  }
  const ask = () => { frame ||= requestAnimationFrame(paint); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  paint();
}
