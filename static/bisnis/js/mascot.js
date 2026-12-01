(() => {
  'use strict';
  // Mascot pose machine (plan 7.1). Two renderers share it:
  //  - the hero and portrait sprites (HTML <img> layers crossfaded over an always-opaque base), moved
  //    here verbatim from core.js so the hero behaves exactly as before;
  //  - the counter scene (SVG <image> layers), driven through Umkm.mascots by counter.js.
  // State names map 1:1 to a Rive state machine: Uul idle/greet/worry/relief/point, Zaff idle/think/cheer;
  // inputs tap, chaos (0..1), sorted, pointing, inView.
  const Umkm = window.Umkm;
  const motionOK = Umkm.motionOK;

  // Pose sequencer for Zaff and Uul. Frames are separate registered poses, crossfaded with
  // opacity only. Layers are created only while a frame is live and motion is allowed.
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

  Umkm.onLive((frame, on) => {
    [frame, ...frame.querySelectorAll('[data-seq]')].forEach(host => { if (host.dataset.seq) { if (on) seqStart(host); else seqStop(host); } });
  });

  // Each character answers a click differently: text plus a distinct effect.
  const reactTimers = new WeakMap();
  function respond(who, host) {
    const bubble = host.querySelector('.mascot-bubble');
    bubble.textContent = Umkm.t('react' + who[0].toUpperCase() + who.slice(1));
    bubble.dataset.who = who;
    host.classList.remove('react-uul', 'react-zaff');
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
  Umkm.respond = respond;

  // ---- scene mascots (SVG) --------------------------------------------------------------------------
  const FADE = 140; // ms, inside the 90-160 ms crossfade window of the plan
  let poses = null;
  const posesReady = fetch('/bisnis/mascot-poses.json').then(r => r.json()).then(j => { poses = j; return j; }).catch(() => null);

  // stateFor is pure: inputs in, one pose name per character out.
  function stateFor(who, inp) {
    if (who === 'uul') return inp.pointing ? 'point' : inp.sorted ? 'relief' : inp.chaos > 0 ? 'worry' : 'idle';
    return inp.sorted ? 'cheer' : inp.book ? 'think' : 'idle';
  }
  // bind(slot): the slot <g data-slot> already holds the idle image; add one layer per other state on demand.
  function bind(slot, who) {
    const base = slot.querySelector('image[data-pose="idle"]');
    const layers = { idle: base };
    let current = 'idle';
    let blinkTimer = 0;
    const ensure = async name => {
      if (layers[name]) return layers[name];
      const j = poses || await posesReady;
      const def = j && j[who] && j[who][name];
      if (!def) return null;
      const img = base.cloneNode(false);
      img.removeAttribute('data-pose'); img.dataset.pose = name;
      img.setAttribute('href', def.full);
      img.style.opacity = '0';
      img.classList.add('cs-pose');
      base.after(img);
      layers[name] = img;
      return img;
    };
    // The pose sprites are transparent cut-outs, so an always-opaque idle base would show its arms through
    // a different pose. The base fades out once another pose is fully in, and back in before the others leave.
    const show = async name => {
      const img = await ensure(name);
      if (!img || name === current) return;
      const dur = motionOK.matches ? FADE : 0;
      const prev = layers[current];
      current = name;
      if (name === 'idle') {
        base.style.transitionDuration = dur + 'ms'; base.style.opacity = '1';
        Object.values(layers).forEach(l => { if (l !== base) { l.style.transitionDuration = dur + 'ms'; l.style.opacity = '0'; } });
        return;
      }
      img.style.transitionDuration = dur + 'ms'; img.style.opacity = '1';
      if (prev && prev !== base) { prev.style.transitionDuration = dur + 'ms'; prev.style.opacity = '0'; }
      base.style.transitionDuration = dur + 'ms';
      setTimeout(() => { if (current === name) base.style.opacity = '0'; }, dur);
    };
    // blink: idle only, every 4-6 s while the scene is live
    const blink = () => {
      clearTimeout(blinkTimer);
      blinkTimer = setTimeout(async () => {
        if (current === 'idle' && who === 'uul' && motionOK.matches && !document.hidden) {
          const img = await ensure('blink');
          if (img) { img.style.transitionDuration = '0ms'; img.style.opacity = '1'; setTimeout(() => { img.style.opacity = '0'; }, 110); }
        }
        blink();
      }, 4000 + Math.random() * 2000);
    };
    return {
      show,
      get current() { return current; },
      live(on) { clearTimeout(blinkTimer); if (on) blink(); },
    };
  }
  Umkm.mascots = { stateFor, bind, ready: posesReady };
})();
