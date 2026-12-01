// S4 reveal, S6 pointing and the pinned WhatsApp bar.
(() => {
  'use strict';
  const Umkm = window.Umkm;
  // S4: draw the connecting line and slide Zaff in, once
  document.querySelectorAll('[data-reveal]').forEach(el => {
    if (!('IntersectionObserver' in window)) { el.classList.add('is-in'); return; }
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { el.classList.add('is-in'); io.disconnect(); }
    }, { threshold: 0.3 });
    io.observe(el);
  });
  // S6: Uul switches from idle to the pointing pose and the button pulses once per view
  const cast = document.querySelector('.cta-cast');
  const btn = document.getElementById('ctaBtn');
  if (cast && Umkm) {
    let seen = false;
    const point = () => cast.classList.add('is-pointing');
    // reduced motion: the pointing pose is simply shown, no pulse
    if (!Umkm.motionOK.matches) point();
    Umkm.onLive((frame, on) => {
      if (frame !== cast || !on || seen) return;
      seen = true;
      point();
      if (Umkm.motionOK.matches && btn) {
        btn.classList.add('is-pulse');
        btn.addEventListener('animationend', () => btn.classList.remove('is-pulse'), { once: true });
      }
    });
  }
  // pinned bar: on after the hero leaves the viewport, off while the CTA is visible
  const bar = document.querySelector('[data-wa-bar]');
  const hero = document.querySelector('.hero');
  const section = document.getElementById('contact');
  if (bar && hero && section && 'IntersectionObserver' in window) {
    let heroGone = false, ctaIn = false;
    const sync = () => bar.classList.toggle('is-on', heroGone && !ctaIn);
    new IntersectionObserver(e => { heroGone = !e[0].isIntersecting; sync(); }).observe(hero);
    new IntersectionObserver(e => { ctaIn = e[0].isIntersecting; sync(); }).observe(section);
  }
})();
