(() => {
  'use strict';
  const canvas = document.querySelector('#game');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const platforms = [{ x: 0, y: 480, w: 250, h: 60 }, { x: 390, y: 480, w: 210, h: 60 }, { x: 740, y: 480, w: 220, h: 60 }];
  const goal = { x: 850, y: 420, r: 23 };
  const player = { x: 70, y: 430, w: 28, h: 38 };
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#141424';
    ctx.fillRect(0, 0, W, H);
    platforms.forEach((p) => { ctx.fillStyle = '#3c365a'; ctx.fillRect(p.x, p.y, p.w, p.h); });
    ctx.fillStyle = '#b9a6ff';
    ctx.fillRect(player.x, player.y, player.w, player.h);
    ctx.fillStyle = '#f4eaff';
    ctx.fillRect(player.x + 6, player.y + 9, 5, 5);
    ctx.fillRect(player.x + 18, player.y + 9, 5, 5);
    ctx.fillStyle = '#9b96b1';
    ctx.font = '12px monospace';
    ctx.fillText('PORTAL', goal.x - 22, goal.y + 42);
  }
  draw();
})();
