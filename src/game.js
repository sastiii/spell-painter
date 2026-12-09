(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const ui = { timer: $('timer'), score: $('score'), runes: $('runes'), stage: $('stageName'), tag: $('levelTag') };
  function updateHud(time, score, runes) {
    ui.timer.textContent = Math.max(0, time).toFixed(1);
    ui.score.textContent = String(score).padStart(3, '0');
    ui.runes.textContent = runes;
  }
  updateHud(60, 0, 3);
})();
