// The desk stage (plan 5 and 11): loads the props on idle, lays them into the hero desk, builds the sticky stage
// (a copy of the hero desk) and drives its beats. On a phone the scroll track becomes three tabs. The model is
// desk.model.js; the poses are mascot.js. Everything here is a layer over text that is already on the page.
(() => {
  'use strict';
  const CV = window.CV, M = window.DeskModel;
  const hero = document.querySelector('[data-stage="hero"]');
  const slot = document.querySelector('[data-desk-slot]');
  const beatsEl = document.querySelector('[data-beats]');
  if (!hero || !M) return;
  const phone = matchMedia('(max-width: 899px)');

  const propsReady = fetch('/static/cv/scene/desk-props.svg').then(r => r.ok ? r.text() : Promise.reject()).then(text => {
    const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
    return { back: doc.querySelector('[data-layer="back"]'), front: doc.querySelector('[data-layer="front"]') };
  });
  const inject = (stage, props) => {
    const svg = stage.querySelector('svg');
    [['back', props.back], ['front', props.front]].forEach(([name, from]) => {
      const to = svg.querySelector(`[data-layer="${name}"]`);
      from.childNodes.forEach(n => to.append(document.importNode(n, true)));
    });
  };

  propsReady.then(props => {
    inject(hero, props);
    buildStage();
  }).catch(() => { /* props are decoration; the page reads without them */ });

  // ---- the stage -------------------------------------------------------------------------------------------
  function buildStage() {
    if (!slot || !beatsEl) return;
    const stage = hero.cloneNode(true);
    stage.removeAttribute('id');
    stage.dataset.stage = 'desk';
    stage.classList.remove('hero-desk', 'is-live');
    stage.classList.add('desk-stage');
    stage.querySelectorAll('image.pose').forEach(i => i.remove());
    stage.querySelectorAll('image[data-pose="idle"]').forEach(i => i.removeAttribute('style'));
    stage.querySelectorAll('[data-slot]').forEach(g => { g.className.baseVal = ''; g.removeAttribute('style'); });
    stage.querySelectorAll('svg > defs').forEach(d => d.remove());
    const b = stage.querySelector('[data-bubble]'); b.textContent = ''; b.hidden = true;
    slot.setAttribute('role', 'group');
    slot.setAttribute('aria-label', document.getElementById('desk-section').getAttribute('aria-label'));
    slot.append(stage);
    slot.hidden = false;

    // stagger: boards slide in one by one, their things pop on at about 40 ms apart (total under 1.1 s)
    const seen = {};
    stage.querySelectorAll('[data-prop="shelf"]').forEach(g => {
      const bd = +g.dataset.board; seen[bd] = (seen[bd] || 0) + 1;
      g.style.transitionDelay = (bd * 150 + Math.min(seen[bd], 12) * 40) + 'ms';
    });

    const ctl = CV.mascot.bind(stage);
    CV.controllers.push(ctl);
    CV.watch(stage, on => ctl.setLive(on));

    let st = M.create({ reduced: CV.reduced.matches });
    const phoneBody = stage.querySelector('[data-part="phone-body"]');
    let pulsed = false, ringed = false, run = 0;

    const render = () => {
      const d = M.derive(st);
      ['monitor', 'shelf', 'phone'].forEach(p => stage.classList.toggle('has-' + p, d.props[p]));
      if (d.tile == null) delete stage.dataset.tile; else stage.dataset.tile = d.tile;
      if (d.board == null) delete stage.dataset.board; else stage.dataset.board = d.board;
      return d;
    };
    const setBeat = n => {
      const before = st.beat;
      const hadPhone = st.assembled.phone;
      st = M.enter(st, n);
      const d = render();
      if (n === before) return;
      // work is ambient (no timer, no line) and ends the previous beat's hold; present and point are held, then return to idle
      if (d.uul === 'work') ctl.rest('uul', 'work');
      else { ctl.rest('uul', 'idle', false); if (d.uul !== 'idle') ctl.hold('uul', d.uul, d.uulMaxMs, d.uul === 'point' ? 'uul.point' : 'uul.present'); }
      if (n === 3 && !hadPhone && !ringed && CV.motionOK.matches && phoneBody) {
        ringed = true; phoneBody.classList.add('ring'); setTimeout(() => phoneBody.classList.remove('ring'), 500);
      }
      if (n === 3) pulseOnce();
    };
    function pulseOnce() {
      if (pulsed || !CV.motionOK.matches) return;
      const btn = document.querySelector('#contact .btn-primary');
      if (!btn) return;
      pulsed = true; btn.classList.add('pulse'); setTimeout(() => btn.classList.remove('pulse'), 700);
    }
    const hover = h => {
      st = M.hover(st, h);
      const d = render();
      ctl.show('zaff', d.zaff);
    };
    render();

    // hover and focus on a case card or a stack tier light the tile or the board
    beatsEl.addEventListener('pointerover', e => { const c = e.target.closest('[data-tile],[data-board]'); if (c) hover(c.dataset.tile != null ? { tile: +c.dataset.tile } : { board: +c.dataset.board }); });
    beatsEl.addEventListener('focusin', e => { const c = e.target.closest('[data-tile],[data-board]'); if (c) hover(c.dataset.tile != null ? { tile: +c.dataset.tile } : { board: +c.dataset.board }); });
    ['pointerout', 'focusout'].forEach(ev => beatsEl.addEventListener(ev, e => { if (!e.relatedTarget || !beatsEl.contains(e.relatedTarget) || !e.relatedTarget.closest('[data-tile],[data-board]')) hover({}); }));

    // contact: Uul listens while the Email button has focus or hover (there is no text field on this page)
    const mail = beatsEl.querySelector('[data-cta="mail"]');
    if (mail) {
      const listen = on => { if (st.beat === 3 && !CV.reduced.matches) ctl.listen(on); };
      mail.addEventListener('focus', () => listen(true));
      mail.addEventListener('blur', () => listen(false));
      mail.addEventListener('pointerenter', () => listen(true));
      mail.addEventListener('pointerleave', () => { if (document.activeElement !== mail) listen(false); });
    }

    // desktop: the beat under the centre line of the window is the current one
    const articles = [...beatsEl.querySelectorAll('[data-beat]')];
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        if (phone.matches) return;
        entries.forEach(e => { if (e.isIntersecting) setBeat(+e.target.dataset.beat); });
      }, { rootMargin: '-50% 0px -50% 0px' });
      articles.forEach(a => io.observe(a));
    }

    // phone: three tabs replace the scroll track
    const tabs = document.createElement('div');
    tabs.className = 'desk-tabs';
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', CV.lines['tabs.aria'] || 'Desk topics');
    const names = ['projects', 'stack', 'contact'];
    const btns = articles.map((a, i) => {
      const t = document.createElement('button');
      t.type = 'button'; t.id = 'tab-' + names[i]; t.setAttribute('role', 'tab');
      t.setAttribute('aria-controls', a.id);
      t.textContent = a.querySelector('h2').textContent.replace(/ and experience/, '');
      tabs.append(t);
      a.setAttribute('role', 'tabpanel'); a.setAttribute('aria-labelledby', t.id);
      return t;
    });
    slot.append(tabs);
    const setTab = (n, assemble = true) => {
      articles.forEach((a, i) => a.classList.toggle('is-active', i === n - 1));
      btns.forEach((t, i) => { t.setAttribute('aria-selected', i === n - 1); t.tabIndex = i === n - 1 ? 0 : -1; });
      if (assemble) setBeat(n);
    };
    btns.forEach((t, i) => {
      t.addEventListener('click', () => { run++; setTab(i + 1); });
      t.addEventListener('keydown', e => {
        const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!k) return;
        const next = (i + k + btns.length) % btns.length;
        btns[next].focus(); run++; setTab(next + 1); e.preventDefault();
      });
    });
    setTab(1, false);
    // nav links to a beat open its tab on a phone
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href="#work"],a[href="#stack"],a[href="#contact"]');
      if (!a || !phone.matches) return;
      e.preventDefault();
      run++; setTab({ '#work': 1, '#stack': 2, '#contact': 3 }[a.getAttribute('href')]);
      slot.scrollIntoView({ behavior: CV.motionOK.matches ? 'smooth' : 'auto', block: 'start' });
    });
    // first view on a phone: beats 1 to 3 once, 1.2 s each, then wait for taps
    let ran = false;
    CV.watch(slot, on => {
      if (!on || ran || !phone.matches || !CV.motionOK.matches) return;
      ran = true;
      const mine = ++run;
      [1, 2, 3].forEach((n, i) => setTimeout(() => { if (mine === run) setBeat(n); }, i * 1200));
      setTimeout(() => { if (mine === run) setTab(1, false); }, 3 * 1200);
    });
    if (CV.reduced.matches) st = M.enter(st, 3), render();
  }
})();
