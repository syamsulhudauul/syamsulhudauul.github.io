// Pose-sprite machine for /bisnis/enterprise/ (forked idea, own file: nothing shared with the other sites).
// Every sprite has an always-opaque base (idle) and two overlays that crossfade, so a swap never shows a gap.
// A state with no real art (fallback:true in mascot-poses.json) stays on idle; every Wann pose has art now
// except inspect, which is a CPU composite served as a real file. Calm: no overshoot, no loops
// beyond the CSS float and an occasional blink; everything pauses offscreen, when the tab is hidden, and
// under prefers-reduced-motion (still pose, static bubbles).
(() => {
  let poses = {};
  try { poses = JSON.parse(document.getElementById('poses').textContent); } catch {}
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const FADE = 80; // a short cut, not a long fade: two arm positions blended for 140 ms read as a ghost (the UMKM page found the same)

  const sprites = new Map();
  class Sprite {
    constructor(el) {
      this.el = el;
      this.who = el.dataset.mascot;
      this.base = el.querySelector('.base');
      this.over = [...el.querySelectorAll('.over')];
      this.flip = 0;
      this.pose = 'idle';
      this.visible = false;
    }
    def(pose) { return (poses[this.who] || {})[pose]; }
    // set(pose): crossfade to a pose; a fallback pose stays on idle and takes a CSS state instead.
    set(pose) {
      if (pose === this.pose) return;
      const def = this.def(pose);
      this.pose = pose;
      this.el.dataset.pose = pose;
      const real = def && !def.fallback && pose !== 'idle';
      const next = this.over[this.flip % this.over.length];
      const prev = this.over[(this.flip + 1) % this.over.length];
      if (real) {
        this.flip++;
        if (next.getAttribute('src') !== def.src) next.src = def.src;
        next.style.transitionDuration = FADE + 'ms';
        prev.style.transitionDuration = FADE + 'ms';
        next.classList.add('on');
        if (prev !== next) prev.classList.remove('on');
      } else {
        this.over.forEach(o => { o.style.transitionDuration = FADE + 'ms'; o.classList.remove('on'); });
      }
    }
    async play(frames, ms) { for (const f of frames) { this.set(f); await sleep(ms); } }
  }
  document.querySelectorAll('[data-mascot]').forEach(el => sprites.set(el, new Sprite(el)));
  const get = el => sprites.get(typeof el === 'string' ? document.querySelector(el) : el);

  // preload the poses a stage can use when it first comes near the viewport
  const warmed = new Set();
  const warm = (who, names) => names.forEach(n => {
    const d = (poses[who] || {})[n];
    if (!d || !d.src || d.fallback || warmed.has(d.src)) return;
    warmed.add(d.src);
    const i = new Image(); i.src = d.src;
  });
  // only the poses a stage can ask for, and only when it is near: the hero wave, the stage gestures, the blink at idle
  const NEEDS = { hero: ['greet-1', 'greet-2'], sys: ['point', 'inspect', 'hold', 'block', 'approve'], contact: ['hold', 'rest'] };
  const stageOf = el => (el.closest('.hero-stage') ? 'hero' : el.closest('.sys-stage') ? 'sys' : 'contact');

  // visibility: a stage is live when at least 20% shows; loops and timers stop otherwise
  const live = new IntersectionObserver(es => es.forEach(e => {
    const sp = sprites.get(e.target);
    sp.visible = e.isIntersecting;
    e.target.classList.toggle('is-live', e.isIntersecting && !document.hidden);
  }), { threshold: 0 });
  const near = new IntersectionObserver(es => es.forEach(e => {
    const sp = sprites.get(e.target);
    if (e.isIntersecting && sp.who === 'wann') warm('wann', NEEDS[stageOf(e.target)] || []);
    if (e.isIntersecting && sp.who === 'zaff') warm('zaff', ['cheer', 'blink']);
    if (e.isIntersecting && sp.who === 'uul') warm('uul', ['relief', 'blink']);
  }), { rootMargin: '200px 0px' });
  sprites.forEach((_, el) => { live.observe(el); near.observe(el); });
  // the blink frame follows once the page is idle
  (window.requestIdleCallback || (f => setTimeout(f, 2500)))(() => setTimeout(() => warm('wann', ['blink']), 5000));
  document.addEventListener('visibilitychange', () => sprites.forEach((sp, el) => el.classList.toggle('is-live', sp.visible && !document.hidden)));

  // blink: a short close every 4 to 7 s while idle, in view, motion allowed
  const blinkers = [...sprites.values()].filter(sp => sp.el.hasAttribute('data-blink'));
  blinkers.forEach((sp, i) => {
    const tick = async () => {
      await sleep(4000 + Math.random() * 3000 + i * 900);
      if (!rm.matches && sp.visible && !document.hidden && sp.pose === 'idle' && sp.def('blink')) {
        sp.set('blink'); await sleep(110); if (sp.pose === 'blink') sp.set('idle');
      }
      tick();
    };
    tick();
  });

  // bubbles: short factual lines; speak() swaps text, show() and hide() are opacity only
  const bubble = (el, on) => el && el.classList.toggle('is-on', on);

  // hero: one small wave after load (three beats at most), then the bubble, then still
  const hero = document.querySelector('.hero-stage');
  if (hero) {
    const w = get(hero.querySelector('[data-mascot=wann]'));
    const b = hero.querySelector('.bubble');
    if (rm.matches) bubble(b, true);
    else {
      sleep(800).then(async () => {
        await w.play(['greet-1', 'greet-2', 'greet-1', 'greet-2', 'greet-1', 'idle'], 220);
      });
      sleep(1200).then(() => { bubble(b, true); sleep(4000).then(() => { if (!rm.matches) bubble(b, false); }); });
    }
  }

  // contact: the button takes one outline ring, Uul blinks and takes a relieved pose after the email click (never the point pose: it aims away from the button); Wann rests; Zaff only cheers on a click
  const contact = document.querySelector('.contact');
  if (contact) {
    const uul = get(contact.querySelector('[data-mascot=uul]'));
    const wann = get(contact.querySelector('[data-mascot=wann]'));
    const zaff = get(contact.querySelector('[data-mascot=zaff]'));
    const btn = contact.querySelector('.btn');
    const bubbles = contact.querySelectorAll('.bubble');
    let done = false;
    const enter = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting || done) return;
      done = true;
      bubbles.forEach(x => bubble(x, true));
      wann.set('rest');
      if (rm.matches) return;
      btn.classList.add('ring');
      setTimeout(() => btn.classList.remove('ring'), 900);
    }), { threshold: 0.5 });
    enter.observe(contact);
    // the CTA is the one success moment on a page with no form: a click opens the mail client, Zaff cheers once
    btn.addEventListener('click', async () => {
      if (rm.matches) return;
      zaff.set('cheer');
      uul.set('relief');
      await sleep(1400);
      zaff.set('idle');
      uul.set('idle');
    });
  }

  window.Mascot = { get, sprites, bubble, rm, sleep };
})();
