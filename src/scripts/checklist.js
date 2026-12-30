// Adds up the points of the ticks in Checklist.astro and shows the advice that goes with the
// sum. Everything happens on the page: nothing is stored, and nothing is sent.
document.querySelectorAll('[data-checklist]').forEach((list) => {
  const boxes = [...list.querySelectorAll('input')];
  const answers = [...list.querySelectorAll('[data-from]')];

  function advise() {
    const sum = boxes.reduce((n, b) => n + (b.checked ? Number(b.dataset.points) : 0), 0);
    const show = answers.filter((a) => sum >= Number(a.dataset.from)).pop();
    for (const a of answers) a.classList.toggle('off', a !== show);
  }
  list.addEventListener('change', advise);
  // Some browsers bring the ticks back after "back".
  addEventListener('pageshow', advise);
  advise();
});
