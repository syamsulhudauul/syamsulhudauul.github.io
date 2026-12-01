// Language toggle for /bisnis/enterprise/. Both languages are embedded as JSON; nodes carry data-copy keys.
(() => {
  const read = id => { try { return JSON.parse(document.getElementById(id).textContent); } catch { return {}; } };
  const copy = { id: read('copy-id'), en: read('copy-en') };
  const key = 'preferred_lang';
  const buttons = document.querySelectorAll('[data-lang]');
  function apply(lang) {
    const text = copy[lang];
    document.documentElement.lang = lang;
    document.title = text.title + ' | Syamsul Huda';
    document.querySelector('.topbar nav').setAttribute('aria-label', lang === 'en' ? 'Main navigation' : 'Navigasi utama');
    document.querySelectorAll('[data-copy]').forEach(el => { el.textContent = text[el.dataset.copy]; });
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === lang)));
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    const lang = button.dataset.lang;
    apply(lang);
    try { localStorage.setItem(key, lang); } catch {}
  }));
  try { if (localStorage.getItem(key) === 'en') apply('en'); } catch {}
})();
