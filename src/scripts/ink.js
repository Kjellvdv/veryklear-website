// Draws the picture in InkFigure.astro. The time map says when the pen reaches each pixel;
// here it becomes a mask that grows, with the full-size drawing showing through it.
const SECONDS = 3.2;
const load = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };

const figure = document.querySelector('[data-ink]');
if (figure && !matchMedia('(prefers-reduced-motion:reduce)').matches) prepare(figure);

async function prepare(figure) {
  const img = figure.querySelector('img');
  const show = () => { figure.classList.remove('is-drawing'); figure.classList.add('is-drawn'); };
  try {
    const [map] = await Promise.all([load(figure.dataset.ink), img.decode()]);
    // Too late: the blank sheet has already lifted by itself.
    if (getComputedStyle(figure, '::after').opacity !== '1') return show();
    figure.classList.add('is-drawing');
    const seen = new IntersectionObserver((e) => {
      if (!e.some((x) => x.isIntersecting)) return;
      seen.disconnect();
      draw(figure, img, map, show);
    }, { threshold: 0.3 });
    seen.observe(figure);
  } catch {
    show();
  }
}

function draw(figure, img, map, show) {
  const w = map.naturalWidth, h = map.naturalHeight;
  const mask = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const mx = mask.getContext('2d', { willReadFrequently: true });
  mx.drawImage(map, 0, 0);
  const data = mx.getImageData(0, 0, w, h);
  const times = Array.from({ length: 256 }, () => []);
  for (let i = 0; i < data.data.length; i += 4) times[data.data[i]].push(i + 3);
  data.data.fill(0);

  const wide = Math.min(img.naturalWidth, Math.round(img.clientWidth * Math.min(devicePixelRatio, 2)));
  const canvas = Object.assign(document.createElement('canvas'), { width: wide, height: Math.round((wide * h) / w) });
  canvas.setAttribute('aria-hidden', 'true');
  const cx = canvas.getContext('2d');
  figure.append(canvas);

  let from = 0, t0 = 0;
  const step = (now) => {
    t0 ||= now;
    const s = Math.min(1, (now - t0) / (SECONDS * 1000));
    // The lines take three quarters of the time, the red the rest.
    const to = Math.floor(256 * (s < 0.75 ? s * 0.96 : 0.72 + (s - 0.75) * 1.12));
    for (; from < Math.min(256, to); from++) for (const i of times[from]) data.data[i] = 255;
    mx.putImageData(data, 0, 0);
    cx.globalCompositeOperation = 'copy';
    cx.drawImage(mask, 0, 0, canvas.width, canvas.height);
    cx.globalCompositeOperation = 'source-in';
    cx.drawImage(img, 0, 0, canvas.width, canvas.height);
    if (s < 1) return requestAnimationFrame(step);
    show();
    canvas.remove();
  };
  requestAnimationFrame(step);
}
