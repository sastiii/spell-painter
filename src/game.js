(() => {
  'use strict';
  function hit(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
  const player = { x: 70, y: 430, w: 28, h: 38, vx: 0, vy: 0, ground: false };
  const hazard = { x: 475, y: 455, w: 70, h: 25 };
  if (hit(player, hazard)) player.vy = 0;
})();
