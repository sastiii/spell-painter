(() => {
  'use strict';
  const canvas = document.querySelector('#game');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const platforms = [{ x: 0, y: 480, w: 250, h: 60 }, { x: 390, y: 480, w: 210, h: 60 }, { x: 740, y: 480, w: 220, h: 60 }];
  const goal = { x: 850, y: 420, r: 23 };
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#141424';
    ctx.fillRect(0, 0, W, H);
    platforms.forEach((p) => { ctx.fillStyle = '#3c365a'; ctx.fillRect(p.x, p.y, p.w, p.h); });
    ctx.beginPath();
    ctx.arc(goal.x, goal.y, goal.r + 5, 0, Math.PI * 2);
    ctx.strokeStyle = '#6ee7f5';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  draw();
})();
