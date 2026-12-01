// Loads the counter scene code (model + interaction, about 6 KB gzip) only when the stage is near the viewport,
// so none of it sits in the initial transfer. The stage reserves its aspect ratio in CSS, so nothing shifts.
(() => {
  'use strict';
  const stage = document.querySelector('[data-counter-src]');
  if (!stage) return;
  const add = src => new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = fail;
    document.head.appendChild(s);
  });
  const boot = () => add('/bisnis/js/counter.model.js').then(() => add('/bisnis/js/counter.js')).catch(() => {});
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { io.disconnect(); boot(); }
    }, { rootMargin: '600px 0px' });
    io.observe(stage);
  } else {
    boot();
  }
})();
