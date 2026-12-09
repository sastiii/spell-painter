(() => {
  'use strict';
  const canvas = document.querySelector('#game');
  let drawing = false;
  let stroke = [];
  function pos(e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) * canvas.width) / r.width, y: ((e.clientY - r.top) * canvas.height) / r.height };
  }
  canvas.addEventListener('pointerdown', (e) => { drawing = true; stroke = [pos(e)]; });
  canvas.addEventListener('pointermove', (e) => { if (drawing) stroke.push(pos(e)); });
})();
