(() => {
  'use strict';
  const platforms = [];
  function conjureRune(stroke) {
    if (stroke.length <= 3) return;
    const xs = stroke.map((p) => p.x);
    const ys = stroke.map((p) => p.y);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    const w = Math.max(...xs) - x;
    if (w > 40) platforms.push({ x, y, w: Math.min(250, w), h: 12, life: 8, isRune: true });
  }
  conjureRune([]);
})();
