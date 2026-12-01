// S2 counter scene. Loaded lazily by counter-boot.js (stage within 600 px of the viewport); fetches the Anatomy-built SVG, then
// wires the interaction contract of plan section 4 / 11: real buttons over the phone, notebook and
// packing table, chat bubbles that pop out and fly onto the ticket rail, mascot reactions, beats
// (scroll on desktop, tabs on phones). State lives in counter.model.js; this file only draws it.
(() => {
  'use strict';
  const stage = document.querySelector('[data-counter-src]');
  if (!stage) return;
  const wrap = stage.closest('.counter-stage-wrap');
  const section = document.getElementById('counter');
  const controls = wrap.querySelector('[data-counter-controls]');
  const live = wrap.querySelector('[data-counter-live]');
  const tabs = section.querySelector('[data-counter-tabs]');
  const beatEls = [...section.querySelectorAll('.counter-beats li')];
  const Umkm = window.Umkm;
  const M = window.CounterModel;
  const VB = [900, 720];
  const SPRING = getComputedStyle(document.documentElement).getPropertyValue('--spring').trim() || 'cubic-bezier(.34,1.56,.64,1)';
  const motion = () => Umkm.motionOK.matches;

  let started = false;
  let svg = null;
  let anchors = null;
  let state = M.initial();
  let pointing = false;
  let pointTimer = 0;
  let isLive = false;
  let touched = false;
  let machines = null;
  let hotEls = {};
  let bubbles = [];
  let badgeEl = null;
  let dobelEl = null;
  let speechEls = {};
  let speechTimers = {};
  let wiggleTimer = 0;
  let wiggled = false;
  let prevDerived = M.derive(state, { chats: [], parcels: 3 }, false);

  const data = () => ({ chats: Umkm.raw('sceneChats') || [], parcels: 3 });
  const derived = () => M.derive(state, data(), pointing);

  // ---- loading --------------------------------------------------------------------------------
  const load = () => {
    if (started) return;
    started = true;
    Promise.all([
      fetch(stage.dataset.counterSrc).then(r => (r.ok ? r.text() : Promise.reject(new Error(r.status)))),
      fetch('/bisnis/scene/anchors.json').then(r => r.json()),
    ]).then(([markup, a]) => {
      anchors = a;
      stage.innerHTML = markup;
      svg = stage.querySelector('svg');
      svg.setAttribute('aria-hidden', 'true'); // the group carries the description
      stage.classList.add('is-loaded');
      init();
    }).catch(() => { started = false; });
  };
  load(); // counter-boot.js only loads this file once the stage is within 600 px of the viewport

  // ---- geometry: viewBox units -> stage pixels (the svg uses "slice", so it can crop on phones) ------
  // cached: only the stage's size matters, and it changes only on resize (reading layout per bubble is slow on phones)
  let geoCache = null;
  const geo = () => {
    if (geoCache) return geoCache;
    const w = stage.clientWidth; const h = stage.clientHeight;
    const s = Math.max(w / VB[0], h / VB[1]);
    return (geoCache = { s, ox: (w - VB[0] * s) / 2, oy: (h - VB[1] * s) / 2, w, h });
  };
  const px = (x, y) => { const g = geo(); return [g.ox + x * g.s, g.oy + y * g.s]; };

  // ---- overlay: hotspots, bubbles, badge, speech -----------------------------------------------------
  function el(tag, cls, parent, attrs = {}) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    if (parent) parent.appendChild(n);
    return n;
  }

  function buildOverlay() {
    const overlay = el('div', 'counter-overlay', stage);
    const hotWrap = el('div', 'counter-hotspots', stage);
    // hotspots: real buttons, at least 44 px, names from the copy file
    [['phone', 'sceneHotPhone', 'tapPhone'], ['book', 'sceneHotBook', 'tapBook'], ['pack', 'sceneHotPack', 'tapPack']].forEach(([key, label, action]) => {
      const b = el('button', 'counter-hot', hotWrap, { type: 'button', 'data-hot': key });
      b.dataset.label = label;
      b.addEventListener('click', () => { touched = true; dispatch({ type: action }); });
      hotEls[key] = b;
    });
    badgeEl = el('span', 'counter-badge', overlay);
    dobelEl = el('span', 'counter-dobel', overlay);
    ['uul', 'zaff'].forEach(who => { speechEls[who] = el('p', 'counter-speech', overlay, { 'data-who': who }); });
    layout();
  }

  function layout() {
    if (!anchors) return;
    const g = geo();
    Object.entries(hotEls).forEach(([key, b]) => {
      const h = anchors.hot[key];
      let [x0, y0] = px(h.x, h.y);
      let w = h.w * g.s;
      let hh = h.h * g.s;
      if (w < 44) { x0 -= (44 - w) / 2; w = 44; }
      if (hh < 44) { y0 -= (44 - hh) / 2; hh = 44; }
      Object.assign(b.style, { left: x0 + 'px', top: y0 + 'px', width: w + 'px', height: hh + 'px' });
      b.setAttribute('aria-label', Umkm.t(b.dataset.label));
    });
    const [bx, by] = px(anchors.badge.x, anchors.badge.y);
    badgeEl.style.transform = `translate(${bx}px, ${by}px)`;
    // dashboard "dobel" chip sits at the third row
    const row = anchors.dashRows[3];
    const [dx, dy] = px(row.x, row.y);
    // the label sits just above the laptop lid, where no bubble can cover it
    const top = px(anchors.dashRows[0].x, anchors.dashRows[0].y);
    dobelEl.style.transform = `translate(${top[0]}px, ${top[1] - 22 * g.s * 1.4}px)`;
    // speech bubbles: Uul's sits above his head, Zaff's to the right of hers (away from Uul), never over a face
    ['uul', 'zaff'].forEach(who => {
      const a = anchors[who + 'Stand'];
      const left = who === 'zaff';
      const [sx, sy] = px(a.x + (left ? a.w * 0.1 : -a.w * 0.1), a.y - a.h * (left ? 0.78 : 1.0));
      const room = left ? g.w - sx - 6 : Math.min(sx, g.w - sx) * 2 - 12;
      speechEls[who].style.maxWidth = Math.max(110, Math.min(room, 230)) + 'px';
      speechEls[who].style.transform = `translate(${Math.max(6, sx)}px, ${Math.max(40, sy)}px)`;
    });
    stage.style.setProperty('--cs-font', Math.max(11, Math.min(13, g.w / 56)).toFixed(1) + 'px');
    pileCache = null;
    placeBubbles();
  }

  // The pile: bubbles are measured, then set in two staggered rows on the counter top, below both mascots'
  // faces. Neighbours never overlap; the second row tucks under the first by a few pixels at the corners only,
  // so every bubble's text stays readable and the pile still looks piled. Cached until a resize or a language change.
  const TILT = [-3, 2.5, -2, 3, -2.5];
  let pileCache = null;
  function layoutPile() {
    if (pileCache) return pileCache;
    ensureBubbles();
    const g = geo();
    const zs = anchors.pileZone.corners;
    const xs = zs.map(p => p[0]); const ys = zs.map(p => p[1]);
    const [cx, cyTop] = px((Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2);
    // both waist lines: nothing may sit above them or it would cover a face
    const waist = Math.max(...['uul', 'zaff'].map(w => px(anchors[w + 'Stand'].x, anchors[w + 'Stand'].y)[1]));
    const size = bubbles.map(b => {
      const wasHidden = b.hidden;
      if (wasHidden) { b.style.visibility = 'hidden'; b.hidden = false; }
      const r = [b.offsetWidth, b.offsetHeight];
      if (wasHidden) { b.hidden = true; b.style.visibility = ''; }
      return r;
    });
    const rows = [[0, 1, 2], [3, 4]].map(r => r.filter(i => i < bubbles.length));
    const GAP = 6;
    // on wide stages the pile stays left of the laptop, so the dashboard and its duplicate mark stay visible
    const dash = anchors.dashRows[0];
    const limit = g.w > 520 ? Math.min(g.w - 6, px(dash.x, dash.y)[0] - (dash.w * g.s) / 2 + 14) : g.w - 6;
    const out = [];
    let y = Math.max(cyTop - 6, waist + 10);
    rows.forEach((row, ri) => {
      const total = row.reduce((n, i) => n + size[i][0], 0) + GAP * (row.length - 1);
      const rowH = Math.max(...row.map(i => size[i][1]));
      let x = cx - total / 2 + (ri ? size[row[0]][0] * 0.35 : 0); // row 2 sits off-centre, under the gaps
      x = Math.max(6, Math.min(x, limit - total));
      row.forEach((i, k) => {
        const [w, h] = size[i];
        out[i] = { x: x + w / 2, y: y + rowH / 2 + (k % 2 ? 4 : -2), rot: TILT[i % TILT.length] };
        x += w + GAP;
      });
      y += rowH - 3; // tuck 3 px under the row above
    });
    return (pileCache = out);
  }
  const pileXY = i => layoutPile()[i];
  function ensureBubbles() {
    const chats = Umkm.raw('sceneChats') || [];
    const overlay = stage.querySelector('.counter-overlay');
    while (bubbles.length < chats.length) {
      const b = el('div', 'counter-bubble', overlay);
      b.hidden = true;
      el('span', 'cb-src', b);
      el('span', 'cb-text', b);
      bubbles.push(b);
    }
    chats.forEach(([text, src], i) => {
      bubbles[i].querySelector('.cb-text').textContent = text;
      bubbles[i].querySelector('.cb-src').textContent = Umkm.t('sceneSrc' + src[0].toUpperCase() + src.slice(1));
      bubbles[i].dataset.src = src;
    });
  }
  // put visible bubbles at their resting place (no animation)
  function placeBubbles() {
    if (!anchors) return;
    ensureBubbles();
    const d = derived();
    bubbles.forEach((b, i) => {
      const p = pileXY(i);
      b._rest = p;
      if (!b.hidden && !b._flying) b.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) rotate(${p.rot}deg)`;
    });
    if (d.pileSize === 0 && !state.sorted) bubbles.forEach(b => { b.hidden = true; });
  }

  // ---- animation helpers -----------------------------------------------------------------------------
  const anim = (node, frames, opts) => node.animate(frames, { fill: 'both', ...opts });
  function popBubbles(count) {
    const [sx, sy] = px(anchors.phoneScreen.x, anchors.phoneScreen.y);
    for (let i = 0; i < count; i++) {
      const b = bubbles[i];
      const p = pileXY(i);
      b._flying = false;
      b.hidden = false;
      b.style.opacity = '';
      if (!motion()) { b.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) rotate(${p.rot}deg)`; continue; }
      b._flying = true;
      const a = anim(b, [
        { transform: `translate(${sx}px, ${sy}px) translate(-50%, -50%) scale(.3)`, opacity: 0 },
        { transform: `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) rotate(${p.rot}deg) scale(1)`, opacity: 1 },
      ], { duration: 320, delay: i * 90, easing: SPRING });
      a.onfinish = () => { b._flying = false; a.commitStyles?.(); a.cancel(); b.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) rotate(${p.rot}deg)`; };
      // tick the badge up as each bubble lands
      setTimeout(() => setBadge(i + 1), i * 90 + 200);
    }
    if (!motion()) setBadge(count);
  }
  function flyToRail() {
    const chats = (Umkm.raw('sceneChats') || []).length;
    const tabs = [...svg.querySelectorAll('.cs-tab')];
    for (let i = 0; i < chats; i++) {
      const b = bubbles[i];
      const slot = anchors.railSlot[i];
      const [tx, ty] = px(slot.x, slot.y);
      const fill = () => { tabs[i]?.classList.add('is-filled'); };
      if (!motion()) { b.hidden = true; fill(); continue; }
      if (b.hidden) { const p = pileXY(i); b.hidden = false; b.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) rotate(${p.rot}deg)`; }
      b._flying = true;
      const from = b.style.transform || `translate(${pileXY(i).x}px, ${pileXY(i).y}px) translate(-50%, -50%)`;
      const a = anim(b, [
        { transform: from, opacity: 1 },
        { transform: `translate(${(pileXY(i).x + tx) / 2}px, ${Math.min(pileXY(i).y, ty) - 40}px) translate(-50%, -50%) scale(.6)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${tx}px, ${ty}px) translate(-50%, -50%) scale(.1)`, opacity: 0 },
      ], { duration: 520, delay: i * 70, easing: 'cubic-bezier(.22,1,.36,1)' });
      a.onfinish = () => { b.hidden = true; b._flying = false; a.cancel(); fill(); };
    }
    // badge counts back down
    setBadge(0);
  }
  let badgeN = 0;
  function setBadge(n) {
    badgeN = n;
    badgeEl.textContent = n > 0 ? String(n) : '';
    badgeEl.classList.toggle('is-on', n > 0);
    badgeEl.title = n > 0 ? Umkm.t('sceneBadge', { n }) : '';
  }

  // ---- speech bubbles ------------------------------------------------------------------------------
  function say(who, key) {
    const n = speechEls[who];
    clearTimeout(speechTimers[who]);
    n.textContent = Umkm.t(key);
    n.dataset.key = key;
    n.classList.add('is-on');
    speechTimers[who] = setTimeout(() => n.classList.remove('is-on'), 4800);
  }

  // ---- render --------------------------------------------------------------------------------------
  function render(announce) {
    const d = derived();
    Object.entries(d.classes).forEach(([c, on]) => svg.classList.toggle(c, on));
    stage.dataset.beat = String(d.beat);
    // mascots
    ['uul', 'zaff'].forEach(who => machines[who].show(d.mascot[who]));
    const was = prevDerived;
    if (d.mascot.uul !== was.mascot.uul) {
      if (d.mascot.uul === 'worry') say('uul', 'sceneUulWorry');
      if (d.mascot.uul === 'relief') say('uul', 'sceneUulRelief');
      if (d.mascot.uul === 'idle') speechEls.uul.classList.remove('is-on');
    }
    if (d.mascot.zaff !== was.mascot.zaff) {
      if (d.mascot.zaff === 'think') say('zaff', 'sceneZaffThink');
      if (d.mascot.zaff === 'cheer') say('zaff', 'sceneZaffCheer');
      if (d.mascot.zaff === 'idle') speechEls.zaff.classList.remove('is-on');
    }
    // bubbles and slips
    if (d.pileSize > 0 && was.pileSize === 0) popBubbles(d.pileSize);
    if (d.queueLength > 0 && was.queueLength === 0) flyToRail();
    if (d.queueLength === 0 && was.queueLength > 0) {
      svg.querySelectorAll('.cs-tab').forEach(t => t.classList.remove('is-filled'));
    }
    if (d.pileSize === 0 && d.queueLength === 0 && was.pileSize > 0) { bubbles.forEach(b => { b.hidden = true; }); setBadge(0); }
    dobelEl.classList.toggle('is-on', state.book && !state.sorted);
    dobelEl.textContent = Umkm.t('sceneDup');
    controls.querySelector('[data-act=sort]').disabled = state.sorted;
    // beats / tabs
    beatEls.forEach(li => li.classList.toggle('is-active', +li.dataset.beat === d.beat));
    tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.beat === d.beat)));
    section.classList.toggle('has-beat', d.beat > 0);
    if (announce) announceState(d, was);
    prevDerived = d;
  }
  function announceState(d, was) {
    let msg = '';
    if (state.sorted && !was.inputs.sorted) msg = Umkm.t('sceneLiveSorted');
    else if (d.pileSize > 0 && was.pileSize === 0) msg = Umkm.t('sceneLiveChats', { n: d.pileSize });
    else if (state.book && !was.classes['s-book']) msg = Umkm.t('sceneLiveBook');
    else if (state.pack && !was.classes['s-pack']) msg = Umkm.t('sceneLivePack');
    else if (d.beat === 0 && was.beat > 0) msg = Umkm.t('sceneLiveReset');
    if (msg) live.textContent = msg;
  }

  function dispatch(action) {
    const before = state;
    state = M.reduce(state, action);
    if (state === before) return;
    clearTimeout(pointTimer);
    pointing = false;
    if (state.sorted) pointTimer = setTimeout(() => { pointing = true; render(false); }, 1500);
    render(true);
  }

  // ---- beats -------------------------------------------------------------------------------------------
  const phone = window.matchMedia('(max-width: 840px)');
  function setBeat(n) { dispatch({ type: 'beat', beat: n }); }
  function initBeats() {
    // desktop: the beat under the middle of the viewport drives the scene (native scroll, nothing intercepted)
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        // a manual tap, key press or tab hands control to the reader until they press Ulang
        if (phone.matches || touched) return;
        entries.forEach(e => { if (e.isIntersecting) setBeat(+e.target.dataset.beat); });
      }, { rootMargin: '-45% 0px -45% 0px' });
      beatEls.forEach(li => io.observe(li));
    }
    tabs.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { touched = true; setBeat(+b.dataset.beat); }));
    const sync = () => { section.classList.toggle('is-tabs', phone.matches); tabs.hidden = !phone.matches; };
    sync();
    phone.addEventListener('change', sync);
    // phones: play 1 -> 3 once on first view (1.2 s per beat), then wait for taps
    if ('IntersectionObserver' in window) {
      const once = new IntersectionObserver(entries => {
        if (!entries.some(e => e.isIntersecting && e.intersectionRatio >= 0.5)) return;
        once.disconnect();
        if (!phone.matches || !motion() || touched) return;
        setBeat(1);
        setTimeout(() => { if (!touched) setBeat(2); }, 1200);
        setTimeout(() => { if (!touched) setBeat(3); }, 2400);
      }, { threshold: [0.5] });
      once.observe(stage);
    }
  }

  // ---- idle hint: the phone wiggles once after 3 s without interaction ---------------------------------
  function scheduleWiggle() {
    clearTimeout(wiggleTimer);
    if (!isLive || wiggled || touched || !motion()) return;
    wiggleTimer = setTimeout(() => {
      if (!isLive || touched) return;
      const p = svg.querySelector('[data-part="phone-body"]');
      p.classList.add('cs-wiggle');
      p.addEventListener('animationend', () => p.classList.remove('cs-wiggle'), { once: true });
      wiggled = true;
    }, 3000);
  }

  // ---- init ---------------------------------------------------------------------------------------------
  function init() {
    machines = {
      uul: Umkm.mascots.bind(svg.querySelector('[data-slot=uul]'), 'uul'),
      zaff: Umkm.mascots.bind(svg.querySelector('[data-slot=zaff]'), 'zaff'),
    };
    buildOverlay();
    controls.hidden = false;
    controls.querySelector('[data-act=sort]').addEventListener('click', () => { touched = true; dispatch({ type: 'sort' }); });
    controls.querySelector('[data-act=reset]').addEventListener('click', () => { touched = false; svg.querySelectorAll('.cs-tab').forEach(t => t.classList.remove('is-filled')); bubbles.forEach(b => { b.getAnimations().forEach(a => a.cancel()); b.hidden = true; b._flying = false; }); setBadge(0); dispatch({ type: 'reset' }); });
    initBeats();
    new ResizeObserver(() => { geoCache = null; layout(); }).observe(stage);
    Umkm.onLang(() => { layout(); ensureBubbles(); render(false); });
    Umkm.onLive((frame, on) => {
      if (frame !== stage) return;
      isLive = on;
      Object.values(machines).forEach(m => m.live(on));
      if (on) scheduleWiggle(); else clearTimeout(wiggleTimer);
    });
    Umkm.watch(stage);
    ensureBubbles();
    render(false);
    // expose for QA and for later steps; not part of any public API
    Umkm.counter = { dispatch, get state() { return state; }, get derived() { return derived(); } };
  }
})();
