// from core.js: remember the still srcset of the Wann blink picture
  frames.forEach(frame => {
    const source = frame.querySelector('[data-loop]');
    if (source) source.dataset.still = source.getAttribute('srcset');
  });

// from setLive(): swap the Wann blink loop in while the frame is live
    const source = frame.querySelector('[data-loop]');
    if (source) source.srcset = on && motionOK.matches ? source.dataset.loop : source.dataset.still;

// from respond(): the click-reaction class reset also removed 'react-wann'
host.classList.remove('react-wann', 'react-uul', 'react-zaff');
