(() => {
  'use strict';
  let keys = {};
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
  function tryJump(player) {
    if ((keys.w || keys.arrowup || keys[' ']) && player.ground) {
      player.vy = -440;
      player.ground = false;
    }
  }
  tryJump({ vy: 0, ground: true });
})();
