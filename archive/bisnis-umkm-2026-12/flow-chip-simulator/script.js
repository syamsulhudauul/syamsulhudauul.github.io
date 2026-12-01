// from core.js (2bcaf94 index.html inline script): state and handlers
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


// from apply(): called renderFeed() after the data-i18n pass so chips and rows followed the language
renderFeed();
