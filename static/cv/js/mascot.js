// Pose state machine for Uul and Zaff on the CV desk (plan 8). Poses are separate registered renders, so they
// are swapped with opacity only: a 140 ms dissolve for the two close pairs (idle and closed, idle and relief),
// an 80 ms cut for every other pair. A scene is a .stage element holding the desk SVG with two <g data-slot>.
// Names: Uul idle, blink, greet, wave1, wave2, relief, point, present, listen, work; Zaff idle, blink, think, explain, cheer.
// Bridge frames (point-mid, think-mid) hold 90 ms between idle and point or think; eyes-closed partners
// (listen-closed, work-closed, think-closed) take a blink while their pose is held.
(() => {
  'use strict';
  const CV = window.CV;
  const FADE = 140, CUT = 80;
  const fadeSafe = (a, b) => (a === 'idle' && (b === 'relief' || b === 'blink')) || (b === 'idle' && (a === 'relief' || a === 'blink'));
  const BRIDGE = { uul: { 'idle>point': 'point-mid', 'point>idle': 'point-mid' }, zaff: { 'idle>think': 'think-mid', 'think>idle': 'think-mid' } };
  const BRIDGE_MS = 90;
  // the eyes-closed render of each held pose, same body and alpha, so the blink is an opacity flick
  const CLOSED = { uul: { idle: 'blink', listen: 'listen-closed', work: 'work-closed' }, zaff: { idle: 'blink', think: 'think-closed' } };
  const SESSION = 'cv-greeted';

  CV.mascot = { bind };
  CV.controllers = [];
  CV.on('cta', () => CV.controllers.forEach(c => c.react()));
  const hero = document.querySelector('[data-stage="hero"]');
  if (hero && hero.querySelector('[data-slot]')) {
    const ctl = bind(hero, { greet: true });
    CV.controllers.push(ctl);
    CV.hero = ctl;
    CV.watch(hero, on => ctl.setLive(on));
  }

  function bind(stage, { greet = false } = {}) {
    const svg = stage.querySelector('svg');
    const bubble = stage.querySelector('[data-bubble]');
    const who = {};
    ['uul', 'zaff'].forEach(name => {
      const slot = svg.querySelector(`[data-slot="${name}"]`);
      const base = slot.querySelector('image[data-pose="idle"]');
      const w = { name, slot, base, layers: { idle: base }, current: 'idle', rest: 'idle', hop: false, want: null, tilt: 0, timer: 0, blinkTimer: 0 };
      who[name] = w;
    });

    const defOf = (name, pose) => CV.poses[name] && CV.poses[name][pose];
    // add the layer for a pose when it is first needed, as a clone of the idle image with another href
    function layer(w, pose) {
      if (w.layers[pose]) return w.layers[pose];
      const def = defOf(w.name, pose);
      if (!def || !def.src) return null;
      const img = w.base.cloneNode(false);
      img.dataset.pose = pose;
      img.setAttribute('href', def.src);
      // a full sprite (the wave frames) is cut back to the waist-crop height, so no legs show under the desk
      if (def.h) { img.setAttribute('height', (parseFloat(w.base.getAttribute('height')) * def.h).toFixed(1)); img.style.clipPath = `inset(0 0 ${((1 - 1 / def.h) * 100).toFixed(2)}% 0)`; }
      img.style.opacity = '0';
      img.classList.add('pose');
      w.base.after(img);
      w.layers[pose] = img;
      return img;
    }
    const setTilt = (w, deg) => { w.tilt = deg; w.slot.style.setProperty('--tilt', deg + 'deg'); };

    // show(name, pose): the pose is one of the state names; a fallback state maps to its stand-in (idle plus a tilt).
    // idle to point and idle to think go through a bridge frame for 90 ms; a request that arrives meanwhile lands after it.
    function show(name, pose) {
      const w = who[name];
      const def = defOf(name, pose);
      if (!def) return;
      const real = def.use || pose;
      setTilt(w, def.tilt && CV.motionOK.matches ? def.tilt : 0);
      if (w.hop) { w.want = real; return; }
      const mid = CV.motionOK.matches && BRIDGE[name][`${w.current}>${real}`];
      if (mid && layer(w, mid)) {
        w.hop = true; w.want = real;
        swap(w, mid);
        setTimeout(() => { w.hop = false; swap(w, w.want); }, BRIDGE_MS);
        return;
      }
      swap(w, real);
    }
    function swap(w, real) {
      if (real === w.current) return;
      const img = layer(w, real);
      if (!img) return;
      const prev = w.layers[w.current];
      const dur = CV.motionOK.matches ? (fadeSafe(w.current, real) ? FADE : CUT) : 0;
      w.current = real;
      const t = dur + 'ms';
      if (real === 'idle') {
        w.base.style.transitionDuration = t; w.base.style.opacity = '1';
        Object.values(w.layers).forEach(l => { if (l !== w.base) { l.style.transitionDuration = t; l.style.opacity = '0'; } });
        return;
      }
      img.style.transitionDuration = t; img.style.opacity = '1';
      if (prev && prev !== w.base) { prev.style.transitionDuration = t; prev.style.opacity = '0'; }
      w.base.style.transitionDuration = t;
      setTimeout(() => { if (w.current === real) w.base.style.opacity = '0'; }, dur);
    }

    // hold(name, pose, ms): show a pose, then return to the resting pose (a newer hold replaces an older one)
    function hold(name, pose, ms, line) {
      const w = who[name];
      clearTimeout(w.timer);
      show(name, pose);
      if (line) say(name, line);
      w.timer = setTimeout(() => show(name, w.rest), ms);
    }
    // rest(name, pose, apply): the pose a character settles into between holds (idle, or Uul's ambient work at the
    // desk). apply shows it now and ends any hold left over from an earlier beat; without it only the target changes.
    function rest(name, pose, apply = true) {
      const w = who[name];
      w.rest = pose;
      if (!apply || w.busy) return;
      clearTimeout(w.timer);
      show(name, pose);
    }
    // listen(on): Uul attends while the Email button has focus or hover; pointing wins, so it never cuts a point short
    function listen(on) {
      const w = who.uul;
      if (!live || w.busy || (w.current === 'point' && on)) return;
      clearTimeout(w.timer);
      show('uul', on ? 'listen' : w.rest);
    }

    function say(name, key) {
      if (!bubble) return;
      bubble.textContent = CV.lines[key] || '';
      bubble.dataset.who = name;
      bubble.hidden = !bubble.textContent;
      clearTimeout(bubble.__t);
      bubble.__t = setTimeout(() => { bubble.textContent = ''; bubble.hidden = true; }, 7000);
    }

    // breath and blink run only while the scene is live (CSS on .is-live handles the breath). Each character closes
    // its eyes in any pose that has a closed partner; Zaff is on a slower, offset clock so the two never blink together.
    function blink(w) {
      clearTimeout(w.blinkTimer);
      w.blinkTimer = setTimeout(() => {
        const partner = CLOSED[w.name][w.current];
        if (partner && !w.hop && CV.motionOK.matches && !document.hidden && !w.busy) {
          const img = layer(w, partner);
          if (img) {
            img.style.transitionDuration = '0ms'; img.style.opacity = '1';
            w.slot.append(img); // closed partner paints above whatever is showing
            setTimeout(() => { img.style.opacity = '0'; }, 110);
          }
        }
        blink(w);
      }, w.name === 'uul' ? 4000 + Math.random() * 2000 : 5500 + Math.random() * 3000);
    }
    let live = false;
    function setLive(on) {
      live = on;
      stage.classList.toggle('is-live', on && CV.motionOK.matches);
      Object.values(who).forEach(w => clearTimeout(w.blinkTimer));
      if (on) { Object.values(who).forEach(blink); if (greet) maybeGreet(); Object.values(who).forEach(w => { if (!w.busy && w.rest !== 'idle') show(w.name, w.rest); }); }
      else { Object.values(who).forEach(w => { clearTimeout(w.timer); show(w.name, 'idle'); }); }
    }

    // hello: once per session, art only, about 2 s of wave then idle (plan 11 row 1). Reduced motion shows the grin still.
    let greeted = false;
    function maybeGreet() {
      if (greeted) return;
      greeted = true;
      if (!CV.motionOK.matches) { show('uul', 'greet'); return; }
      try { if (sessionStorage.getItem(SESSION)) return; sessionStorage.setItem(SESSION, '1'); } catch (e) {}
      const seq = ['wave1', 'wave2', 'wave1', 'wave2', 'wave1', 'wave2'];
      who.uul.busy = true;
      seq.forEach((p, i) => setTimeout(() => live && show('uul', p), i * 280));
      setTimeout(() => { who.uul.busy = false; if (live) show('uul', 'idle'); }, seq.length * 280 + 200);
    }
    if (greet && !CV.motionOK.matches) show('uul', 'greet'); // the still is there from the start

    // tap on a mascot: tilt 2 degrees and lift 2 px, one speech line, the pose stays
    stage.querySelectorAll('.mascot-hit').forEach(btn => btn.addEventListener('click', () => {
      const w = who[btn.dataset.who];
      if (CV.motionOK.matches) {
        w.slot.classList.remove('tapped'); void w.slot.getBoundingClientRect(); w.slot.classList.add('tapped');
        setTimeout(() => w.slot.classList.remove('tapped'), 320);
      }
      say(w.name, w.name + '.tap');
    }));

    // Download or Email clicked: Uul relief for 3 s, Zaff cheers 200 ms later with a 2 px bounce (plan 8.2)
    function react() {
      if (!live) return;
      hold('uul', 'relief', 3000, 'uul.relief');
      setTimeout(() => {
        if (!live) return;
        hold('zaff', 'cheer', 3000, 'zaff.cheer');
        if (CV.motionOK.matches) { who.zaff.slot.classList.remove('bounce'); void who.zaff.slot.getBoundingClientRect(); who.zaff.slot.classList.add('bounce'); setTimeout(() => who.zaff.slot.classList.remove('bounce'), 400); }
      }, 200);
    }

    const ctl = { stage, who, show, hold, rest, listen, say, react, setLive, get live() { return live; } };
    return ctl;
  }
})();
