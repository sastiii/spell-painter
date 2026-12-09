(() => {
  'use strict';
  const canvas = document.querySelector('#game');
  const W = canvas.width;
  const H = canvas.height;
  const spawn = { x: 70, y: 430 };
  const player = { x: spawn.x, y: spawn.y, w: 28, h: 38, vx: 0, vy: 0 };
  function integrateGravity(dt) {
    player.vy += 1050 * dt;
    player.x = Math.max(0, Math.min(W - player.w, player.x + player.vx * dt));
    player.y += player.vy * dt;
    if (player.y > H + 30) {
      player.x = spawn.x;
      player.y = spawn.y;
      player.vx = 0;
      player.vy = 0;
    }
  }
  integrateGravity(0.016);
})();
