(() => {
  'use strict';
  const soundBtn = document.getElementById('soundBtn');
  let sound = true;
  soundBtn.addEventListener('click', () => {
    sound = !sound;
    soundBtn.textContent = sound ? '♫' : '♪';
    soundBtn.setAttribute('aria-pressed', String(sound));
  });
})();
