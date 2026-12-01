(() => {
  'use strict';
  // Indonesian is pre-rendered in the HTML; both maps are also embedded as JSON for the toggle.
  const readCopy = id => { try { return JSON.parse(document.getElementById(id).textContent); } catch (e) { return {}; } };
  const I18N = { id: readCopy('copy-id'), en: readCopy('copy-en') };
  const KEY = 'preferred_lang';
  let lang = 'id';
  try { const v = localStorage.getItem(KEY); if (v === 'id' || v === 'en') lang = v; } catch (e) {}

  const html = document.documentElement;
  const motionOK = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const langHandlers = [];
  const liveHandlers = [];
  // Shared by mascot.js and counter.js. Strings come from the same embedded JSON as the toggle.
  const Umkm = window.Umkm = {
    motionOK,
    get lang() { return lang; },
    t: (key, vars) => {
      let v = I18N[lang][key];
      if (v == null) return '';
      if (vars) Object.keys(vars).forEach(k => { v = String(v).replace('{' + k + '}', vars[k]); });
      return v;
    },
    raw: key => I18N[lang][key],
    onLang: fn => { langHandlers.push(fn); },
    onLive: fn => { liveHandlers.push(fn); },
    // Loops run only while a frame is on screen and the tab is visible: register extra frames here.
    watch: frame => { frames.push(frame); if (io) io.observe(frame); },
  };

  // Frames are live while at least 35% is on screen and the tab is visible (leave below 10%).
  const liveFrames = new Set();
  const frames = [...document.querySelectorAll('[data-art-reveal], [data-live]')];
  function setLive(frame, on) {
    frame.classList.toggle('is-live', on);
    liveHandlers.forEach(fn => fn(frame, on));
  }
  function syncLive() {
    frames.forEach(frame => setLive(frame, !document.hidden && liveFrames.has(frame)));
  }
  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(entries => {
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
    frames.forEach(frame => io.observe(frame));
  } else {
    frames.forEach(frame => liveFrames.add(frame));
    syncLive();
  }
  document.addEventListener('visibilitychange', syncLive);
  motionOK.addEventListener('change', syncLive);

  function apply() {
    const t = I18N[lang];
    html.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const v = t[el.dataset.i18n];
      if (v == null) return;
      if (el.hasAttribute('data-html')) el.innerHTML = v;
      else el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-pair]').forEach(el => { el.textContent = el.dataset[lang] || el.dataset.id; });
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
    document.querySelectorAll('a[data-wa]').forEach(a => { a.href = a.dataset.wa + '?text=' + encodeURIComponent(t[a.dataset.waText || 'waText']); });
    document.querySelectorAll('.lang-btn').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  }
  function setLang(next) {
    if (next === lang) return;
    lang = next;
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    const swap = () => { apply(); langHandlers.forEach(fn => fn(lang)); html.classList.remove('lang-swap'); };
    if (motionOK.matches) { html.classList.add('lang-swap'); setTimeout(swap, 60); } else swap();
  }
  document.querySelectorAll('.lang-btn').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
  apply();
})();
