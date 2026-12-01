// Language and brief links for /bisnis/enterprise/. English is pre-rendered; both languages ship as JSON.
// Initial language: a stored choice wins; with none, a browser language starting with "id" selects Indonesian.
(() => {
  const read = id => { try { return JSON.parse(document.getElementById(id).textContent); } catch { return {}; } };
  const copy = { id: read('copy-id'), en: read('copy-en') };
  const email = (document.querySelector('.addr') || {}).textContent || '';
  const key = 'preferred_lang';
  const buttons = document.querySelectorAll('[data-lang]');

  const listeners = [];
  // Ent: small bridge for the stage scripts: current language text and a hook for language changes
  window.Ent = { lang: () => document.documentElement.lang, t: k => (copy[document.documentElement.lang] || copy.en)[k], onLang: fn => listeners.push(fn) };

  const mailto = (text, titleKey) => {
    const subject = titleKey ? text['svc.link.subject'].replace('{name}', text[titleKey]) : text['brief.subject'];
    return 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text['brief.body']);
  };

  function apply(lang) {
    const text = copy[lang];
    if (!text || document.documentElement.lang === lang) return;
    document.documentElement.lang = lang;
    document.title = text['meta.og'] + ' | Syamsul Huda';
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.content = text['meta.description'];
    document.querySelectorAll('[data-copy]').forEach(el => { el.textContent = text[el.dataset.copy]; });
    document.querySelectorAll('[data-attr]').forEach(el => {
      const [attr, k] = el.dataset.attr.split(':');
      el.setAttribute(attr, text[k]);
    });
    document.querySelectorAll('[data-mailto]').forEach(a => { a.href = mailto(text, a.dataset.mailto); });
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    listeners.forEach(fn => fn(lang));
  }

  buttons.forEach(b => b.addEventListener('click', () => {
    const lang = b.dataset.lang;
    try { localStorage.setItem(key, lang); } catch {}
    if (lang === document.documentElement.lang) return;
    // changed nodes fade out and in (120 ms in all); reduced motion swaps at once. Sizes never change, so CLS stays 0.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return apply(lang);
    document.documentElement.classList.add('lang-swap');
    setTimeout(() => { apply(lang); requestAnimationFrame(() => document.documentElement.classList.remove('lang-swap')); }, 60);
  }));

  let stored = null;
  try { stored = localStorage.getItem(key); } catch {}
  const wanted = stored === 'id' || stored === 'en' ? stored : (/^id\b/i.test(navigator.language || '') ? 'id' : 'en');
  apply(wanted);
})();
