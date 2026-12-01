// Shared bits for the CV page: motion preference, scene visibility, a tiny event bus, the top bar hairline,
// the Download and Email reactions, and the idle load of the desk scripts. No dependencies.
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = {};
  const CV = (window.CV = {
    reduced,
    motionOK: { get matches() { return !reduced.matches; } },
    lines: JSON.parse(document.getElementById('cv-lines')?.textContent || '{}'),
    poses: JSON.parse(document.getElementById('cv-poses')?.textContent || '{}'),
    on(name, fn) { (listeners[name] ||= []).push(fn); },
    emit(name, arg) { (listeners[name] || []).forEach(fn => fn(arg)); },
    scenes: new Set(),
  });

  // A scene is live while it is on screen (enter at 35%, leave below 10%) and the tab is visible.
  // Every loop and timer it owns stops when live is false.
  const io = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    entries.forEach(e => {
      const scene = e.target.__scene;
      if (!scene) return;
      if (e.intersectionRatio >= 0.35) scene.onScreen = true;
      else if (e.intersectionRatio < 0.1) scene.onScreen = false;
      scene.update();
    });
  }, { threshold: [0, 0.1, 0.35] });
  CV.watch = (el, live) => {
    const scene = { onScreen: !io, live, state: false, update() { const on = this.onScreen && !document.hidden; if (on !== this.state) { this.state = on; live(on); } } };
    el.__scene = scene;
    CV.scenes.add(scene);
    if (io) io.observe(el); else scene.update();
    return scene;
  };
  document.addEventListener('visibilitychange', () => CV.scenes.forEach(s => s.update()));

  // top bar hairline after 8 px of scroll
  const bar = document.querySelector('.topbar');
  if (bar) {
    let on = false;
    const check = () => { const next = scrollY > 8; if (next !== on) { on = next; bar.classList.toggle('is-scrolled', on); } };
    addEventListener('scroll', check, { passive: true });
    check();
  }

  // Download CV and Email: tell the scenes (Uul relief, Zaff cheer) and say it for screen readers
  const status = document.getElementById('cv-status');
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-cta]');
    if (!a) return;
    const kind = a.dataset.cta;
    CV.emit('cta', kind);
    if (status) status.textContent = kind === 'download' ? CV.lines['js.downloaded'] || '' : CV.lines['js.mail'] || '';
    if (kind === 'download') {
      const label = a.querySelector('.cta-label');
      if (label) { const old = label.textContent; label.textContent = CV.lines['js.downloaded'] || old; setTimeout(() => { label.textContent = old; if (status) status.textContent = ''; }, 3000); }
    }
  });

  // the "Skip to the 30-second read" arrow bobs once after 3 s of nobody scrolling (plan 11 row 5)
  const skip = document.querySelector('.hero-skip');
  if (skip) setTimeout(() => { if (reduced.matches || scrollY > 40 || document.hidden) return; skip.classList.add('bob'); setTimeout(() => skip.classList.remove('bob'), 500); }, 3000);

  // the desk scripts come after the first paint, on idle
  const load = src => new Promise((ok, fail) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = fail; document.head.append(s); });
  const idle = window.requestIdleCallback || (fn => setTimeout(fn, 500));
  CV.ready = !document.querySelector('[data-stage="hero"]') ? Promise.resolve() : new Promise(ok => {
    const go = () => load('/static/cv/js/desk.model.js').then(() => load('/static/cv/js/desk.js')).then(ok, ok);
    if (document.readyState === 'complete') idle(go); else addEventListener('load', () => idle(go));
  });
})();
