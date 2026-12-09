(() => {
  'use strict';
  const canvas = document.querySelector('#game');
  const W = canvas.width;
  const player = { x: 70, y: 430, w: 28, h: 38, vx: 0, vy: 0 };
  let keys = {};
  window.addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
  window.addEventListener('blur', () => { keys = {}; });
  function stepMovement(dt) {
    const speed = 230;
    if (keys.a || keys.arrowleft) player.vx = -speed;
    else if (keys.d || keys.arrowright) player.vx = speed;
    else player.vx *= 0.8;
    player.x = Math.max(0, Math.min(W - player.w, player.x + player.vx * dt));
  }
  stepMovement(0.016);
})();
