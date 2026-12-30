// The red thread on the home page (Kjell, 2026-12-30): one line that starts at the
// bottom edge of the hero, runs through the five steps, opens the document of each step
// when it gets there, and ends as a circle around the booking button.
//
// The path is worked out from where the elements really are, so it follows any copy change
// and any screen width. It flows in wide curves and goes behind the cards, but never behind
// words that aren't on a card: the line is painted above the section backgrounds and below
// their content (Home.astro). One <path> per stretch, so a scroll only repaints the stretch
// that's growing.
//
// Hooks in the markup: [data-thread] the wrapper, .thread and .thread-top the two <svg>s,
// [data-thread-ring] the card it circles, [data-thread-steps] the list, [data-lane] every section after it, [data-thread-end] the button.
const NS = 'http://www.w3.org/2000/svg';
const root = document.querySelector('[data-thread]');
if (root) thread(root);

function thread(root) {
  const $ = (s) => root.querySelector(s);
  const base = $('.thread');
  const top = $('.thread-top');
  const hero = $('.hero');
  const ring = $('[data-thread-ring]');
  const steps = [...root.querySelectorAll('[data-thread-steps] > li')];
  const lanes = [...root.querySelectorAll('[data-lane] > .wrap')];
  const end = $('[data-thread-end]');
  if (!hero || !ring || !end || !steps.length) return;

  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let segs = []; // { d, at, len, paths, shown }
  let trail = []; // [length along the line, lowest point so far]
  let total = 0;
  let drawn = 0;
  let goal = 0;
  let frame = 0;
  let sized = '';

  const mix = (a, b, t) => a + (b - a) * t;
  const box = (el) => {
    const a = el.getBoundingClientRect();
    const b = root.getBoundingClientRect();
    const l = a.left - b.left, t = a.top - b.top;
    return { l, t, r: l + a.width, b: t + a.height, w: a.width, h: a.height, x: l + a.width / 2, y: t + a.height / 2 };
  };

  // The words the line has to stay clear of: everything that isn't on a card.
  const CARDS = '.card,.doc';
  function words(el) {
    const out = [];
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const b = root.getBoundingClientRect();
    while (walk.nextNode()) {
      const n = walk.currentNode;
      if (!n.data.trim() || n.parentElement.closest(`${CARDS},.thread-num`)) continue;
      const btn = n.parentElement.closest('.btn');
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of btn ? [btn.getBoundingClientRect()] : range.getClientRects()) out.push({ l: r.left - b.left, t: r.top - b.top, r: r.right - b.left, b: r.bottom - b.top });
    }
    return out;
  }
  const around = (list) => ({ l: Math.min(...list.map((o) => o.l)), t: Math.min(...list.map((o) => o.t)), r: Math.max(...list.map((o) => o.r)), b: Math.max(...list.map((o) => o.b)) });

  // A smooth line through points: { x, y, dir? }. Without a `dir` a point leans towards its
  // nearest neighbour, so short stretches never overshoot. Returns one curve per gap.
  function smooth(pts) {
    const gap = (a, b) => Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const lean = pts.map((p, i) => {
      if (p.dir) { const n = Math.hypot(...p.dir); return [p.dir[0] / n, p.dir[1] / n]; }
      const a = pts[i - 1] ?? p, b = pts[i + 1] ?? p;
      const before = gap(a, p), after = gap(p, b);
      const vx = ((p.x - a.x) / before) * after + ((b.x - p.x) / after) * before;
      const vy = ((p.y - a.y) / before) * after + ((b.y - p.y) / after) * before;
      const n = Math.hypot(vx, vy) || 1;
      return [vx / n, vy / n];
    });
    return pts.slice(1).map((q, i) => {
      const p = pts[i], k = gap(p, q) * 0.37, [ax, ay] = lean[i], [bx, by] = lean[i + 1];
      return `C${f(p.x + ax * k)} ${f(p.y + ay * k)} ${f(q.x - bx * k)} ${f(q.y - by * k)} ${f(q.x)} ${f(q.y)}`;
    });
  }
  const f = (n) => Math.round(n * 10) / 10;

  // A hand-drawn ring around o, clockwise from one angle to another (0 is its right side),
  // wider at the end than at the start, so the two ends lie next to each other.
  function loop(o, px, py, from, to) {
    const n = Math.round((to - from) / 40);
    return Array.from({ length: n + 1 }, (_, i) => {
      const s = i / n, a = ((from + (to - from) * s) * Math.PI) / 180;
      const rx = o.w / 2 + px * (0.45 + s * 0.55), ry = o.h / 2 + py * (0.5 + s * 0.5);
      return { x: o.x + Math.cos(a) * rx, y: o.y + Math.sin(a) * ry, dir: [-Math.sin(a) * rx, Math.cos(a) * ry] };
    });
  }

  // Where the line goes. Points, not lines: smooth() bends it through them.
  function route(W) {
    const pts = [];
    const to = (x, y, dir) => pts.push({ x, y, dir });
    const wide = getComputedStyle(steps[0]).gridTemplateColumns.split(' ').length > 1;
    const inner = box(steps[0]);
    const margin = inner.l; // free space beside the content, on both sides
    const edge = { l: Math.max(11, margin - Math.min(70, margin * 0.6)), r: Math.min(W - 11, inner.r + Math.min(70, margin * 0.6)) };

    // 1. Out of the hero's bottom edge and around the card.
    const top = box(hero).b;
    const c = box(ring), before = box(ring.previousElementSibling);
    const px = Math.min(32, W - c.r - 10);
    if (wide) {
      to(mix(c.x, c.r, 0.1), top, [0.5, 1]);
      to(mix(c.x, c.r, 0.5), before.y);
    }
    else {
      const text = around(words(ring.closest('.wrap')));
      to(mix(inner.l, inner.r, 0.8), top, [0.2, 1]);
      to(edge.r, mix(text.t, text.b, 0.4), [0, 1]);
      to(edge.r - 3, text.b - 8, [0, 1]);
      to(mix(c.x, c.r, 0.6), before.y + 20);
    }
    pts.push(...loop(c, px, 27, -44, wide ? 446 : 436));

    // 2. Past the heading of the dark band and from number to number.
    const marks = [];
    const nums = steps.map((s) => box(s.querySelector('.thread-num')));
    const text = steps.map((s) => around(words(s)));
    const docs = steps.map((s) => box(s.querySelector('.doc')));
    const head = steps[0].closest('.wrap').firstElementChild;
    const [h, p] = [...head.children].map((el) => around(words(el)));
    if (wide) {
      to(mix(h.r, p.l, 0.62), h.t - 6, [-0.4, 1]);
      to(mix(h.r, p.l, 0.42), h.b + 2, [-0.45, 1]);
      to(mix(h.l, h.r, 0.55), Math.max(h.b, p.b) + 16);
    } else {
      to(edge.l, h.t - 14, [0, 1]);
      to(edge.l + 6, mix(h.t, p.b, 0.5), [0, 1]);
      to(edge.l, p.b - 10, [0, 1]);
    }
    nums.forEach((n, i) => {
      const next = nums[i + 1];
      const atLeft = n.x < W / 2;
      to(n.x, n.y, wide ? [-0.8, 0.6] : [atLeft ? 0.35 : -0.1, 1]);
      marks.push(pts.length - 1);
      if (wide && atLeft) {
        // Out into the margin, back under the text and around to the next number.
        to(edge.l, n.y + 118);
        to(n.x + 34, text[i].b + 38);
        if (next) to(next.x + 104, next.y - 112);
      } else if (wide) {
        to(docs[i].x + 40, n.y + 190);
        to(next.x + 172, next.y - 92);
      } else {
        // Single column: down beside the text, then behind the document to the other side.
        to(n.x - 9, mix(n.b, text[i].b, 0.4));
        to(n.x + 6, text[i].b + 4);
        if (next) to(mix(n.x, next.x, 0.76), docs[i].b + 6);
      }
    });

    // 3. Through the sections: past the heading on its free side, then behind the cards,
    // each time another way: [where past the heading, how far across, how far down].
    const WAYS = [[0.7, 0.56, 0.96], [0.36, 0, 0.8], [0.3, 1, 0.55], [0.2, 0, 0.98]];
    lanes.forEach((wrap, i) => {
      const free = around(words(wrap));
      const cards = [...wrap.querySelectorAll('.card')].filter((el) => !el.parentElement.closest(CARDS)).map(box);
      const all = around(cards);
      const [pass, across, deep] = WAYS[i % WAYS.length];
      if (cards[0].l > free.r) {
        // Text beside the card (the questions): use the empty space under that text.
        to(edge.l + Math.min(16, margin * 0.15), mix(free.t, free.b, 0.1), [0, 1]);
        to(edge.l, free.b - 4, [0, 1]);
        to(mix(free.l, all.l, 0.55), mix(free.b, all.b, 0.34));
        to(mix(free.l, all.l, 0.3), mix(free.b, all.b, 0.66));
        to(mix(free.l, all.l, 0.9), all.b - 10);
        return;
      }
      const x = Math.min(edge.r, Math.max(free.r + 26, mix(free.r, inner.r, pass)));
      if (x > edge.r - 1) {
        to(x, free.t, [0, 1]);
        to(x - 4, free.b, [-0.1, 1]);
      } else to(x, mix(free.t, free.b, 0.5));
      const stack = cards.filter((k, j) => j && k.t > cards[j - 1].b).length;
      if (stack > 0 && !wide) {
        cards.slice(1).forEach((k, j) => to(mix(all.l, all.r, (i + j) % 2 ? 0.7 : 0.3), (cards[j].b + k.t) / 2));
        to(mix(all.l, all.r, 0.74), all.b);
      } else to(mix(edge.l, edge.r, across), mix(all.t, all.b, deep), across % 1 ? undefined : [0, 1]);
    });

    // 4. Around the button: from above when it stands beside the text, from the side when
    // it stands under it.
    const e = box(end), card = box(end.closest('.card'));
    const said = around([...end.closest('.card').querySelectorAll('h2,p')].map(box));
    if (e.l > said.r) {
      to(mix(said.r, e.l, 0.35), card.t + 4);
      pts.push(...loop(e, 26, 21, -120, 300));
    } else {
      to(edge.r, card.t + 10, [0, 1]);
      to(edge.r, e.t - 60, [0, 1]);
      pts.push(...loop(e, 24, 19, 48, 420));
    }
    return { pts, marks };
  }

  function build() {
    const W = root.clientWidth, H = root.offsetHeight;
    if (`${W}x${H}` === sized) return;
    sized = `${W}x${H}`;
    const { pts, marks } = route(W);
    const bits = smooth(pts);
    // One stretch per step, so that a step lights up when its stretch is done.
    const cuts = [0, ...marks, pts.length - 1];
    const list = cuts.slice(1).map((to, i) => `M${f(pts[cuts[i]].x)} ${f(pts[cuts[i]].y)}${bits.slice(cuts[i], to).join('')}`);
    const card = box(end.closest('.card'));

    for (const svg of [base, top]) {
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.querySelectorAll('path').forEach((p) => p.remove());
    }
    const clip = top.querySelector('rect');
    for (const [k, v] of [['x', card.l], ['y', card.t], ['width', card.w], ['height', card.h]]) clip.setAttribute(k, v);

    // Lighter red on black, deep red on white. On the red card the second svg paints it pink.
    const grad = base.querySelector('linearGradient');
    grad.setAttribute('y2', H);
    grad.innerHTML = [...root.children].filter((s) => s.matches('section')).map((s) => {
      const o = box(s), col = s.matches('.block-dark') ? '#e23b5b' : '#c8102e';
      return `<stop offset="${o.t / H}" stop-color="${col}"/><stop offset="${o.b / H}" stop-color="${col}"/>`;
    }).join('');

    const caughtUp = drawn && drawn >= goal - 1;
    segs = []; trail = []; total = 0;
    let low = 0;
    list.forEach((path, i) => {
      const paths = [base, ...(i === list.length - 1 ? [top] : [])].map((svg) => {
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', path);
        svg.append(p);
        return p;
      });
      const len = paths[0].getTotalLength();
      for (let s = 0; s <= len; s += 14) { low = Math.max(low, paths[0].getPointAtLength(s).y); trail.push([total + s, low]); }
      paths.forEach((p) => { p.style.strokeDasharray = `${len} ${len}`; });
      segs.push({ at: total, len, paths, shown: -1 });
      total += len;
    });
    aim(true);
    if (still || caughtUp) drawn = goal;
    paint();
    run();
  }

  // The line's tip stays at about three quarters of the window. What's drawn stays drawn.
  function aim(fresh) {
    const line = innerHeight * 0.72 - root.getBoundingClientRect().top;
    let lo = 0, hi = trail.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (trail[m][1] <= line) lo = m + 1; else hi = m; }
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    const now = still || atEnd ? total : lo ? trail[lo - 1][0] : 0;
    goal = fresh ? now : Math.max(goal, now);
  }

  function paint() {
    for (const s of segs) {
      const shown = Math.min(s.len, Math.max(0, drawn - s.at));
      if (shown === s.shown) continue;
      s.shown = shown;
      for (const p of s.paths) {
        p.style.strokeDashoffset = s.len - shown;
        p.style.visibility = shown < 1 ? 'hidden' : 'visible';
      }
    }
    steps.forEach((li, i) => { const s = segs[i]; if (drawn >= s.at + s.len - 12) li.classList.add('is-lit'); });
    if (drawn >= total - 4) end.classList.add('is-lit');
  }

  function run() {
    if (frame || document.documentElement.classList.contains('is-opening')) return;
    const step = () => {
      const left = goal - drawn;
      if (left > 5000) drawn = goal - 2500; // a jump down the page: don't make anyone wait for it
      drawn = left < 0.6 ? Math.max(drawn, goal) : drawn + Math.min(150, Math.max(2, left * 0.12));
      paint();
      frame = drawn < goal ? requestAnimationFrame(step) : 0;
    };
    frame = requestAnimationFrame(step);
  }

  document.fonts.ready.then(() => {
    root.classList.add('has-thread');
    build();
    new ResizeObserver(build).observe(root);
    if (still) return;
    addEventListener('scroll', () => { aim(); if (goal > drawn) run(); }, { passive: true });
    document.addEventListener('opened', run);
  });
}
