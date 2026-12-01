(() => {
  'use strict';
  // Indonesian is pre-rendered in the HTML; both maps are also embedded as JSON for the toggle.
  const readCopy = id => { try { return JSON.parse(document.getElementById(id).textContent); } catch (e) { return {}; } };
  const I18N = { id: readCopy('copy-id'), en: readCopy('copy-en') };
  const KEY = 'preferred_lang';
  let lang = 'id';
  try { const v = localStorage.getItem(KEY); if (v === 'id' || v === 'en') lang = v; } catch (e) {}

  const html = document.documentElement;
  const feed = document.getElementById('workflow-feed');
  const flowButtons = [...feed.querySelectorAll('.chip-btn')];
  const feedEvents = [...feed.querySelectorAll('.activity-feed span')];
  let selectedFlow = 0;
  function renderFeed() {
    const flows = I18N[lang].flows;
    flowButtons.forEach((button, index) => {
      button.textContent = flows[index][0];
      button.setAttribute('aria-pressed', String(index === selectedFlow));
    });
    feedEvents.forEach((entry, index) => { entry.textContent = flows[selectedFlow][index + 1]; });
  }
  flowButtons.forEach((button, index) => button.addEventListener('click', () => {
    selectedFlow = index;
    renderFeed();
  }));

  // Loops run only while a frame is on screen and the tab is visible.

  // Pose sequencer for Zaff and Uul. Frames are separate registered poses, crossfaded with
  // opacity only. Layers are created only while a frame is live and motion is allowed.
  const motionOK = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const SEQ = {
    uul: {
      cycle: 6800, phase: 900, hideBase: true,
      poses: { grin: '/static/art/seq/uul-grin.webp', blink: '/static/art/seq/uul-closed.webp', waveMid: '/static/art/seq/uul-wave-mid.webp', waveUp: '/static/art/seq/uul-wave-up.webp' },
      steps: [
        [900, 'grin', 0, 'tilt'], [1640, null, 0, '-tilt'], [2120, null, 0, 'nod'],
        [2940, 'waveMid', 0], [3090, 'waveUp', 0], [3240, 'waveMid', 0], [3390, 'waveUp', 0], [3540, 'waveMid', 0], [3690, 'waveUp', 0], [3840, 'waveMid', 0],
        [4080, null, 0], [5600, 'blink', 0], [5710, null, 0]
      ]
    },
    heroZaff: {
      cycle: 1820, phase: 0, hideBase: true,
      poses: { closed: '/static/art/hero/couple/zaff-pet-blink.webp' },
      steps: [[1700, 'closed', 0]]
    },
    zaff: {
      cycle: 7500, phase: 2400,
      poses: { greet: '/static/art/seq/zaff-greet.webp', chin: '/static/art/seq/zaff-chin.webp', chinClosed: '/static/art/seq/zaff-chin-closed.webp', closed: '/static/art/seq/zaff-closed.webp' },
      steps: [
        [0, 'greet', 240], [1120, null, 300], [3920, 'chin', 300, 'tilt dots'], [4240, 'chinClosed', 80],
        [5580, 'chin', 80], [5700, null, 300, '-tilt -dots'], [6800, 'closed', 100], [6910, null, 120]
      ]
    }
  };
  const seqState = new WeakMap();
  const seqClock = new WeakMap(); // cycle time (ms) per host; negative while waiting for the phase offset
  function seqStart(host) {
    if (seqState.has(host) || !motionOK.matches) return;
    const cfg = SEQ[host.dataset.seq], sprite = host.querySelector('.sprite');
    const layers = {};
    Object.entries(cfg.poses).forEach(([name, url]) => {
      const img = new Image();
      img.className = 'layer'; img.alt = ''; img.decoding = 'async'; img.src = url;
      sprite.insertBefore(img, sprite.querySelector('.zdots'));
      layers[name] = img;
    });
    const baseImg = sprite.querySelector('img:not(.layer)');
    const state = { timers: [], layers, c0: seqClock.has(host) ? seqClock.get(host) : -cfg.phase, t0: performance.now() };
    seqState.set(host, state);
    const show = (name, fade) => {
      if (name && !layers[name].naturalWidth) name = null;
      Object.entries(layers).forEach(([n, img]) => {
        img.style.transitionDuration = fade + 'ms';
        img.style.opacity = (n === name) ? '1' : '0';
      });
      if (cfg.hideBase) { baseImg.style.transitionDuration = fade + 'ms'; baseImg.style.opacity = name ? '0' : '1'; }
    };
    const flag = (spec, skip) => spec.split(' ').forEach(f => {
      if (f === 'dots') host.style.setProperty('--dots-skip', (skip || 0) + 'ms');
      if (f[0] === '-') host.classList.remove('seq-' + f.slice(1)); else host.classList.add('seq-' + f);
    });
    const reset = () => { show(null, 0); flag('-tilt -nod -dots'); };
    const loop = () => {
      state.timers.length = 0;
      reset();
      cfg.steps.forEach(([t, pose, fade, f]) => state.timers.push(setTimeout(() => { show(pose, fade); if (f) flag(f); }, t)));
      state.timers.push(setTimeout(loop, cfg.cycle));
    };
    if (host.dataset.seq === 'heroZaff') {
      state.blink = () => {
        state.timers.forEach(clearTimeout);
        state.timers.length = 0;
        state.c0 = cfg.steps[0][0];
        state.t0 = performance.now();
        show('closed', 0);
        state.timers.push(setTimeout(loop, cfg.cycle - state.c0));
      };
    }
    if (state.c0 < 0) {
      reset();
      state.timers.push(setTimeout(loop, -state.c0));
    } else {
      // resume exactly where the cycle was paused: rebuild the pose and flags, then schedule the rest
      const pos = state.c0 % cfg.cycle;
      reset();
      cfg.steps.forEach(([t, , , f]) => {
        if (t > pos) return;
        if (f) flag(f, pos - t);
      });
      const last = cfg.steps.filter(x => x[0] <= pos).pop();
      show(last ? last[1] : null, 0);
      cfg.steps.forEach(([t, p, fade, f]) => { if (t > pos) state.timers.push(setTimeout(() => { show(p, fade); if (f) flag(f); }, t - pos)); });
      state.timers.push(setTimeout(loop, cfg.cycle - pos));
    }
  }
  function seqStop(host) {
    const state = seqState.get(host);
    if (!state) return;
    seqClock.set(host, state.c0 + (performance.now() - state.t0));
    state.timers.forEach(clearTimeout);
    Object.values(state.layers).forEach(img => img.remove());
    const baseImg = host.querySelector('.sprite img:not(.layer)');
    if (baseImg) { baseImg.style.opacity = ''; baseImg.style.transitionDuration = ''; }
    ['tilt', 'nod', 'dots'].forEach(f => host.classList.remove('seq-' + f));
    seqState.delete(host);
  }
  const liveFrames = new Set();
  const frames = [...document.querySelectorAll('[data-art-reveal], [data-live]')];
  function setLive(frame, on) {
    frame.classList.toggle('is-live', on);
    [frame, ...frame.querySelectorAll('[data-seq]')].forEach(host => { if (host.dataset.seq) { if (on) seqStart(host); else seqStop(host); } });
    const source = frame.querySelector('[data-loop]');
    if (source) source.srcset = on && motionOK.matches ? source.dataset.loop : source.dataset.still;
  }
  frames.forEach(frame => {
    const source = frame.querySelector('[data-loop]');
    if (source) source.dataset.still = source.getAttribute('srcset');
  });
  function syncLive() {
    frames.forEach(frame => setLive(frame, !document.hidden && liveFrames.has(frame)));
  }
  if ('IntersectionObserver' in window) {
    const liveObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
          liveFrames.add(entry.target);
          entry.target.classList.add('art-entered');
        } else if (!entry.isIntersecting || entry.intersectionRatio < 0.1) {
          liveFrames.delete(entry.target);
        }
      });
      syncLive();
    }, { threshold: [0, 0.1, 0.35] });
    frames.forEach(frame => liveObserver.observe(frame));
  } else {
    frames.forEach(frame => liveFrames.add(frame));
    syncLive();
  }
  document.addEventListener('visibilitychange', syncLive);
  motionOK.addEventListener('change', syncLive);

  // Each character answers a click differently: text plus a distinct effect.
  const reactTimers = new WeakMap();
  function respond(who, host) {
    const bubble = host.querySelector('.mascot-bubble');
    bubble.textContent = I18N[lang]['react' + who[0].toUpperCase() + who.slice(1)];
    bubble.dataset.who = who;
    host.classList.remove('react-wann', 'react-uul', 'react-zaff');
    void host.offsetWidth;
    host.classList.add('react-' + who);
    const heroZaff = who === 'zaff' && host.querySelector('.hero-zaff');
    if (heroZaff) seqState.get(heroZaff)?.blink();
    clearTimeout(reactTimers.get(host));
    reactTimers.set(host, setTimeout(() => { host.classList.remove('react-' + who); bubble.textContent = ''; }, 7000));
  }
  document.querySelectorAll('[data-mascot]').forEach(button => {
    button.addEventListener('click', () => respond(button.dataset.mascot, button.closest('.workflow-illustration, .mascot-stage')));
  });

  function apply() {
    const t = I18N[lang];
    html.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const v = t[el.dataset.i18n];
      if (v == null) return;
      if (el.hasAttribute('data-html')) el.innerHTML = v;
      else el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { const v = t[el.dataset.i18nAria]; if (v != null) el.setAttribute('aria-label', v); });
    document.querySelectorAll('[data-i18n-alt]').forEach(el => {
      const v = t[el.dataset.i18nAlt];
      if (v != null) el.alt = v;
    });
    document.querySelectorAll('.mascot-bubble:not(:empty)').forEach(bubble => {
      const who = bubble.dataset.who;
      bubble.textContent = t['react' + who[0].toUpperCase() + who.slice(1)];
    });
    document.title = t.title;
    document.querySelector('.lang-toggle').setAttribute('aria-label', t.langAria);
    document.getElementById('umkm-brand').setAttribute('aria-label', t.brandAria);
    document.querySelector('.site-links').setAttribute('aria-label', t.mainNav);
    renderFeed();
    const cta = document.getElementById('ctaBtn');
    if (cta) cta.href = cta.dataset.wa + '?text=' + encodeURIComponent(t.waText);
    document.querySelectorAll('.lang-btn').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  }
  function setLang(next) {
    if (next === lang) return;
    lang = next;
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    apply();
  }
  document.querySelectorAll('.lang-btn').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
  apply();
})();
