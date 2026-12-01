// S3: stacked cards. Native position: sticky does the stacking (CSS); this adds the "previous card dims and
// shrinks" class once the next card slides over it, and starts each card's line-art draw once.
(() => {
  'use strict';
  const cards = [...document.querySelectorAll('.svc-card')];
  if (!cards.length || !('IntersectionObserver' in window)) { cards.forEach(c => c.classList.add('is-in')); return; }
  const draw = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); draw.unobserve(e.target); } });
  }, { threshold: 0.25 });
  cards.forEach(c => draw.observe(c));
  const desktop = window.matchMedia('(min-width: 841px)');
  // card j covers card j-1 when its top comes within a pin step of the previous card's pin line
  cards.forEach((card, j) => {
    if (j === 0) return;
    const prev = cards[j - 1];
    const line = 88 + (j - 1) * 16 + 40; // px from the top of the viewport
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => prev.classList.toggle('is-under', desktop.matches && e.isIntersecting));
    }, { rootMargin: `0px 0px -${Math.max(0, window.innerHeight - line)}px 0px` });
    io.observe(card);
  });
})();
