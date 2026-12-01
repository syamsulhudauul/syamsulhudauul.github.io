// Loads the S2 scene only when the band is within 600 px of the viewport (none on phones, so nothing is fetched before the band shows): the drawing, its anchors and system.js.
// Until then the stage is an empty deep surface with real text beside it, so nothing blocks the first paint.
(() => {
  const stage = document.querySelector('.sys-stage');
  if (!stage || !('IntersectionObserver' in window)) return;
  const box = stage.querySelector('.scene-box');
  let started = false;
  const start = async () => {
    if (started) return;
    started = true;
    try {
      const [svg, anchors] = await Promise.all([
        fetch(box.dataset.scene).then(r => r.ok ? r.text() : Promise.reject(r.status)),
        fetch(box.dataset.anchors).then(r => r.ok ? r.json() : Promise.reject(r.status)),
      ]);
      box.insertAdjacentHTML('afterbegin', svg);
      const mod = await import('/bisnis/enterprise/js/system.js');
      mod.mount({ stage, box, anchors });
    } catch (err) {
      stage.classList.add('is-static'); // the chips, cards and text still work without the drawing
    }
  };
  new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); start(); } }, { rootMargin: matchMedia('(max-width: 760px)').matches ? '0px' : '600px 0px' }).observe(document.querySelector('#system'));
})();
