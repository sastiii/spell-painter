(() => {
  'use strict';
  const player = { x: 70, y: 430, w: 28, h: 38, vx: 0, vy: 0, ground: false };
  const platforms = [{ x: 0, y: 480, w: 250, h: 60 }];
  function resolveLanding(oldY) {
    player.ground = false;
    for (const p of platforms) {
      if (player.vy >= 0 && oldY + player.h <= p.y + 10 && player.y + player.h >= p.y && player.x + player.w > p.x && player.x < p.x + p.w) {
        player.y = p.y - player.h;
        player.vy = 0;
        player.ground = true;
      }
    }
  }
  resolveLanding(430);
})();
