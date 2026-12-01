// S2 stage: pull the cabinet apart (scroll on desktop, a button anywhere), focus a layer, follow one request.
// Loaded lazily by system-boot.js. All state rules live in system.model.js; this file only touches the DOM.
// Native scroll and native sticky: the wheel is never intercepted. Every action works from keyboard and touch.
import { clamp, follow, progressFor, explodeFor, beatAt, traceSteps, mascotFor, bubbleFor, frameFor, union } from './system.model.js';

export function mount({ stage, box, anchors }) {
  const rm = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 760px)');
  const svg = box.querySelector('svg.control-scene');
  const ui = box.querySelector('.ui'); // chips, leaders, pins, token: the only subtree that reads the live variables
  // seven tier groups (0 plinth, 1-5 tiers, 6 roof): the page moves these directly, so a frame rewrites seven
  // transforms and never invalidates the drawing's 1,500 elements through an inherited custom property
  const tiers = {};
  svg.querySelectorAll(':scope > g').forEach(g => { tiers[+g.getAttribute('class').slice(4)] = g; });
  const lift = [0, 0, 0, 0, 0, 0, 0], liftT = [0, 0, 0, 0, 0, 0, 0];
  const text = stage.closest('.sys-in').querySelector('.sys-text');
  const track = stage.closest('.sys-track');
  const chips = [...stage.querySelectorAll('.chip')];
  const cards = [...document.querySelectorAll('.layer-cards li')];
  const beats = [...text.querySelectorAll('.beats li')];
  const log = text.querySelector('.trace-log');
  const live = document.getElementById('sys-live');
  const toggle = text.querySelector('[data-act=toggle]');
  const okBtn = text.querySelector('[data-act=ok]');
  const deniedBtn = text.querySelector('[data-act=denied]');
  const bubble = stage.querySelector('.bubble-wann');
  const wann = window.Mascot && window.Mascot.get(stage.querySelector('.wann-sys'));
  const T = k => (window.Ent ? window.Ent.t(k) : k);
  const VB = anchors.viewBox;
  const OFF = Object.fromEntries(Object.entries(anchors.explodeOffset).map(([k, v]) => [+k, v]));
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // ---- state ---------------------------------------------------------------------------------------------
  let ex = 1, exT = 1;                 // explode shown and target
  let zoom = 1, zT = 1, tx = 0, txT = 0, ty = 0, tyT = 0; // phone framing
  let manualP = 0;
  let focus = null, trace = null, runId = 0, inView = false, touched = false, autoRan = false, manual = false, beat = 1;
  let raf = 0, last = 0;

  const scrub = () => !phone.matches && !rm.matches;
  const rects = Object.fromEntries(Object.entries(anchors.layer).map(([k, v]) => [+k, v.rect]));
  // Phones: the stage is taller than wide and the drawing wider than the stage, so the visible window is a
  // centred slice (vis units wide) of the viewBox. Frames are worked out in that window, then moved into box units.
  const view = () => { const vis = Math.min(VB[2], VB[2] * stage.clientWidth / (box.offsetWidth || 1)); return { vis, off: (VB[2] - vis) / 2 }; };
  const framed = (rect, pad, maxZoom) => {
    const { vis, off } = view();
    const f = frameFor({ ...rect, x: rect.x - off }, [0, 0, vis, VB[3]], pad, maxZoom);
    return { zoom: f.zoom, tx: f.tx + off * (1 - f.zoom), ty: f.ty };
  };
  const assembledFrame = () => framed(union(Object.values(rects)), 1.1, 2.2);
  const apartFrame = () => framed({ x: 130, y: 30, w: 430, h: 840 }, 1.04, 2.2);
  const focusFrame = n => {
    const r = rects[n], lab = anchors.label[n];
    return framed({ x: r.x, y: r.y - OFF[n], w: lab.x - r.x + 24, h: r.h + 16 }, 1.1, 2.4);
  };
  function retarget() {
    if (!phone.matches) { zT = 1; txT = 0; tyT = 0; return; }
    if (focus) { const f = focusFrame(focus); zT = f.zoom; txT = f.tx; tyT = f.ty; return; }
    const a = assembledFrame(), p = apartFrame();
    zT = a.zoom + (p.zoom - a.zoom) * exT; txT = a.tx + (p.tx - a.tx) * exT; tyT = a.ty + (p.ty - a.ty) * exT;
  }
  // chips ride the tiers with a transform, never with layout: --kpx is one viewBox unit in pixels
  const sizeObs = new ResizeObserver(() => ui.style.setProperty('--kpx', (box.offsetHeight / VB[3]).toFixed(4) + 'px'));
  sizeObs.observe(box);
  function apply() {
    for (let t = 1; t <= 6; t++) if (tiers[t]) tiers[t].style.transform = `translateY(${(-(OFF[t] || 0) * ex + lift[t]).toFixed(2)}px)`;
    ui.style.setProperty('--ex', ex.toFixed(4));
    ui.style.setProperty('--zoom', zoom.toFixed(4));
    // the box transform is written directly: a custom property here would be inherited by the whole drawing
    box.style.transform = phone.matches ? `translateX(-50%) translate(${(tx / 7.2).toFixed(3)}%, ${(ty / 9).toFixed(3)}%) scale(${zoom.toFixed(4)})` : '';
  }
  function tick(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ex = follow(ex, exT, dt); zoom = follow(zoom, zT, dt, 0.2); tx = follow(tx, txT, dt, 0.2); ty = follow(ty, tyT, dt, 0.2);
    let liftDone = true;
    for (let t = 1; t <= 5; t++) { lift[t] = follow(lift[t], liftT[t], dt, 0.08); if (Math.abs(lift[t] - liftT[t]) < 0.05) lift[t] = liftT[t]; else liftDone = false; }
    const done = liftDone && Math.abs(ex - exT) < 0.001 && Math.abs(zoom - zT) < 0.002 && Math.abs(tx - txT) < 0.05 && Math.abs(ty - tyT) < 0.05;
    if (done) { ex = exT; zoom = zT; tx = txT; ty = tyT; }
    apply();
    if (!done) raf = requestAnimationFrame(tick);
    else stage.classList.remove('is-moving');
  }
  function kick() {
    retarget();
    if (rm.matches) { ex = exT; zoom = zT; tx = txT; ty = tyT; for (let t = 1; t <= 5; t++) lift[t] = liftT[t]; apply(); return; }
    if (!raf) { last = performance.now(); stage.classList.add('is-moving'); raf = requestAnimationFrame(tick); }
  }
  const settled = id => new Promise(res => { const w = () => (id !== runId ? res(false) : ex > 0.97 || rm.matches ? res(true) : requestAnimationFrame(w)); w(); });

  // ---- texts and mascot ----------------------------------------------------------------------------------
  function say(key) {
    const t = T(key);
    live.textContent = t;
    return t;
  }
  function refreshWann(override) {
    if (!wann) return;
    const pose = override || mascotFor({ explode: exT, focus, step: trace ? trace.step : null, variant: trace ? trace.variant : 'ok', done: trace ? trace.done : false });
    wann.set(pose);
    const key = bubbleFor({ explode: exT, step: trace ? trace.step : null, variant: trace ? trace.variant : 'ok', done: trace ? trace.done : false });
    if (key && bubble) { bubble.dataset.copy = key; bubble.textContent = T(key); window.Mascot.bubble(bubble, true); }
    else if (bubble) window.Mascot.bubble(bubble, false);
  }
  function setBeat(n) {
    if (n === beat) return;
    beat = n;
    beats.forEach(li => li.classList.toggle('is-on', +li.dataset.beat === n));
  }
  function setToggleLabel() {
    const key = exT > 0.5 ? 'sys.btn.together' : 'sys.btn.apart';
    toggle.dataset.copy = key;
    toggle.textContent = T(key);
  }

  // ---- explode -------------------------------------------------------------------------------------------
  function setExplode(v, byUser) {
    exT = clamp(v);
    if (byUser) { manual = true; if (scrub()) { const r = track.getBoundingClientRect(); manualP = progressFor(r.top, r.height, innerHeight, 72); } }
    if (exT < 0.9 && trace) clearTrace();
    setToggleLabel();
    stage.toggleAttribute('data-assembled', exT < 0.15);
    refreshWann();
    kick();
  }
  toggle.addEventListener('click', () => { touched = true; setExplode(exT > 0.5 ? 0 : 1, true); });

  function onScroll() {
    if (!inView || !scrub()) return;
    const r = track.getBoundingClientRect();
    const p = progressFor(r.top, r.height, innerHeight, 72);
    setBeat(beatAt(p));
    if (trace && !trace.done) return; // a running trace is not interrupted by a scroll
    // a button the visitor pressed holds the pose until the scroll position really moves on (focus jumps do not count)
    if (manual && Math.abs(p - manualP) < 0.04) return;
    manual = false;
    const target = explodeFor(p);
    if (Math.abs(target - exT) > 0.002) setExplode(target);
    if (beatAt(p) === 3 && !autoRan && !touched) { autoRan = true; run('ok'); }
  }

  // ---- focus a layer -------------------------------------------------------------------------------------
  function setFocus(n) {
    touched = true;
    focus = focus === n ? null : n;
    stage.dataset.focus = focus || '';
    chips.forEach(c => c.setAttribute('aria-pressed', String(+c.dataset.layer === focus)));
    cards.forEach(c => c.classList.toggle('is-on', +c.dataset.layer === focus));
    for (let t = 1; t <= 5; t++) liftT[t] = t === focus ? -6 : 0;
    if (focus && exT < 0.9) setExplode(1, true);
    kick();
    refreshWann();
    if (focus && !rm.matches) setTimeout(() => { if (focus && !trace) refreshWann(mascotFor({ explode: exT })); }, 2400);
  }
  chips.forEach(c => c.addEventListener('click', () => setFocus(+c.dataset.layer)));
  stage.addEventListener('keydown', e => {
    const i = chips.indexOf(document.activeElement);
    if (i < 0) return;
    const step = { ArrowDown: -1, ArrowRight: -1, ArrowUp: 1, ArrowLeft: 1 }[e.key]; // tier 5 sits on top
    if (!step) return;
    e.preventDefault();
    chips[(i + step + chips.length) % chips.length].focus();
  });

  // ---- the request trace ---------------------------------------------------------------------------------
  let token = null, pins = [], glow = null;
  const pointOf = (name, step) => {
    const p = name.startsWith('stop') ? anchors.stop[name.slice(4)] : anchors[name];
    return { x: p.x, y: p.y - (OFF[p.tier] || 0) }; // the trace only runs fully apart
  };
  const px = () => box.offsetWidth / VB[2];
  const place = (el, pt, half) => { el.style.transform = `translate(${(pt.x * px() - half).toFixed(1)}px, ${(pt.y * px() - half).toFixed(1)}px)`; };
  function clearTrace() {
    runId++;
    trace = null;
    if (token) { token.getAnimations().forEach(a => a.cancel()); token.remove(); token = null; }
    pins.forEach(p => p.remove()); pins = [];
    if (glow) { glow.remove(); glow = null; }
    log.textContent = '';
    log.classList.remove('is-open');
    stage.classList.remove('is-tracing', 'is-denied');
  }
  function renderLog() {
    if (!trace) return;
    log.querySelectorAll('li').forEach(li => { li.textContent = T(li.dataset.key); });
  }
  function mk(cls) { const el = document.createElement('span'); el.className = cls; ui.appendChild(el); return el; }

  async function run(variant) {
    touched = true;
    clearTrace();
    const id = runId;
    const steps = traceSteps(variant);
    trace = { variant, step: null, done: false };
    stage.classList.add('is-tracing');
    stage.classList.toggle('is-denied', variant === 'denied');
    log.classList.add('is-open');
    steps.forEach(s => { const li = document.createElement('li'); li.dataset.key = s.key; li.textContent = T(s.key); log.appendChild(li); });
    setExplode(1, true);
    if (!(await settled(id))) return;
    const lis = [...log.children];
    const deskLamp = pointOf('deskLamp');
    const finish = () => {
      trace.done = true;
      glow = mk('glow'); place(glow, deskLamp, 16);
      requestAnimationFrame(() => glow && glow.classList.add('on'));
      refreshWann();
      say(variant === 'denied' ? 'wann.no' : 'wann.ok');
    };
    if (rm.matches) {
      // final state at once: every stop lit and numbered, the token parked at the last stop
      steps.forEach((s, i) => { const pin = mk('pin lit' + (s.result ? ' deny' : '')); pin.textContent = s.result ? '×' : String(i + 1); place(pin, pointOf(s.point), 11); pins.push(pin); lis[i].classList.add('is-on'); });
      token = mk('token'); place(token, pointOf(steps[steps.length - 1].point), 7);
      trace.step = steps.length - 1;
      finish();
      return;
    }
    token = mk('token');
    place(token, { x: anchors.tokenStart.x, y: anchors.tokenStart.y - OFF[2] }, 7);
    trace.step = 0;
    refreshWann();
    let from = { x: anchors.tokenStart.x, y: anchors.tokenStart.y - OFF[2] };
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i];
      const to = pointOf(s.point);
      const a = token.animate([{ transform: `translate(${from.x * px() - 7}px, ${from.y * px() - 7}px)` }, { transform: `translate(${to.x * px() - 7}px, ${to.y * px() - 7}px)` }], { duration: 260, easing: 'cubic-bezier(.2,0,0,1)', fill: 'forwards' });
      await a.finished.catch(() => {});
      if (id !== runId) return;
      from = to;
      const pin = mk('pin lit' + (s.result ? ' deny' : '')); pin.textContent = s.result ? '×' : String(i + 1); place(pin, to, 11); pins.push(pin);
      lis[i].classList.add('is-on');
      say(s.key);
      trace.step = i;
      if (i === steps.length - 1) { trace.step = i; finish(); break; }
      refreshWann(i === 0 && variant === 'denied' ? 'block' : 'idle');
      await sleep(s.result ? 360 : 180);
      if (id !== runId) return;
      trace.step = i + 1;
    }
    if (id === runId) { await sleep(1800); if (id === runId && trace && trace.done) { trace.step = null; refreshWann(); } }
  }
  okBtn.addEventListener('click', () => run('ok'));
  deniedBtn.addEventListener('click', () => run('denied'));

  // ---- visibility, hint, language, resize -----------------------------------------------------------------
  let hintTimer = 0;
  new IntersectionObserver(es => es.forEach(e => {
    inView = e.isIntersecting;
    if (inView) {
      onScroll();
      if (phone.matches && !rm.matches && !manual && e.intersectionRatio >= 0.5 && exT === 0) setExplode(1);
      clearTimeout(hintTimer);
      if (!rm.matches && !touched) hintTimer = setTimeout(() => !touched && okBtn.classList.add('hint'), 4000);
    } else { clearTimeout(hintTimer); okBtn.classList.remove('hint'); }
  }), { threshold: [0, 0.5] }).observe(stage);
  okBtn.addEventListener('click', () => okBtn.classList.remove('hint'));
  addEventListener('scroll', onScroll, { passive: true });
  if (window.Ent) window.Ent.onLang(() => { setToggleLabel(); renderLog(); refreshWann(); });
  const mode = () => {
    const s = scrub();
    track.classList.toggle('is-scrub', s);
    text.classList.toggle('scrub', s);
    if (!s) beats.forEach(li => li.classList.add('is-on'));
    else beats.forEach(li => li.classList.toggle('is-on', +li.dataset.beat === beat));
    // phones start assembled and pull apart once on view; desktop without reduced motion follows the scroll
    if (rm.matches) { exT = 1; ex = 1; }
    else if (phone.matches) { if (!manual && !inView) { exT = 0; ex = 0; } }
    if (s) { const r = track.getBoundingClientRect(); const p = progressFor(r.top, r.height, innerHeight, 72); ex = exT = explodeFor(p); beat = 0; setBeat(beatAt(p)); }
    setToggleLabel();
    kick();
  };
  phone.addEventListener('change', mode);
  rm.addEventListener('change', mode);
  mode();
  refreshWann();
  stage.toggleAttribute('data-assembled', exT < 0.15);
  apply();
  box.classList.add('is-ready');
}
