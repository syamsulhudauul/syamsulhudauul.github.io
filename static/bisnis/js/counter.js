// S2 counter scene loader. Fetches the Anatomy-built SVG when the stage is within 600 px of the
// viewport, so the scene never sits in the initial transfer. The stage reserves its aspect ratio in CSS.
(() => {
  'use strict';
  const stage = document.querySelector('[data-counter-src]');
  if (!stage) return;
  let started = false;
  const load = () => {
    if (started) return;
    started = true;
    fetch(stage.dataset.counterSrc)
      .then(r => (r.ok ? r.text() : Promise.reject(new Error(r.status))))
      .then(markup => {
        stage.innerHTML = markup;
        const svg = stage.querySelector('svg');
        if (svg) svg.setAttribute('aria-hidden', 'true'); // the group carries the description
        stage.classList.add('is-loaded');
      })
      .catch(() => { started = false; });
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { io.disconnect(); load(); }
    }, { rootMargin: '600px 0px' });
    io.observe(stage);
  } else {
    load();
  }
})();
