// Small page behaviour for S3, S6 and the phone email bar. Each effect is a class toggled once; CSS does the motion.
// Reduced motion: nothing here animates, the CSS shows final states.
(() => {
  const rm = matchMedia('(prefers-reduced-motion: reduce)');

  // draw-on-enter for the service drawings and the process rail (once)
  const once = new IntersectionObserver((es, io) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.3 });
  document.querySelectorAll('.svc, .steps').forEach(el => once.observe(el));

  // stacked cards (desktop): when the next card slides over, the one beneath scales to .975 and dims
  const cards = [...document.querySelectorAll('.svc')];
  const stacking = () => matchMedia('(min-width: 861px)').matches && !rm.matches;
  let ticking = false;
  const stack = () => {
    ticking = false;
    const on = stacking();
    cards.forEach((c, i) => {
      const next = cards[i + 1];
      const under = on && next && next.getBoundingClientRect().top < c.getBoundingClientRect().top + c.offsetHeight * 0.6 && c.getBoundingClientRect().top <= 72 + i * 14 + 2;
      c.classList.toggle('is-under', !!under);
    });
  };
  const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(stack); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  stack();

  // phone email bar: slides in once the hero has left, hides again at the contact band
  const bar = document.querySelector('.mbar');
  const hero = document.querySelector('.hero');
  const contact = document.querySelector('.contact');
  if (bar && hero && contact) {
    let heroGone = false, atContact = false;
    const show = () => { const on = heroGone && !atContact; bar.classList.toggle('is-on', on); bar.setAttribute('aria-hidden', String(!on)); bar.tabIndex = on ? 0 : -1; };
    new IntersectionObserver(es => es.forEach(e => { heroGone = !e.isIntersecting; show(); })).observe(hero);
    new IntersectionObserver(es => es.forEach(e => { atContact = e.isIntersecting; show(); })).observe(contact);
  }
})();
