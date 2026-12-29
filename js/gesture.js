window.SpellPainter = window.SpellPainter || {};

window.SpellPainter.GestureRecognizer = (() => {
  function dist(a, b) {
    return Math.hypot(b.x - a.x, b.y - a.y);
  }

  function recognize(points) {
    if (!points || points.length < 4) return null;

    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    let pathLen = 0;

    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
      if (i > 0) pathLen += dist(points[i - 1], p);
    }

    if (pathLen < 35) return null;

    const width = maxX - minX;
    const height = maxY - minY;
    const diag = Math.hypot(width, height);
    const start = points[0];
    const end = points[points.length - 1];
    const startEndDist = dist(start, end);
    const center = { x: (minX + maxX) / 2, y: (minY + maxY) / 2 };
    const angle = Math.atan2(end.y - start.y, end.x - start.x);

    // 1. Circle: closed loop (start & end close relative to path length & bounding box)
    if (startEndDist < diag * 0.55 && pathLen > diag * 1.65 && width > 24 && height > 24) {
      return { spell: 'shield', center, angle };
    }

    // 2. Triangle / V-shape (Lightning): significant bend / direction change, not a straight line
    const straightness = startEndDist / pathLen;
    if (straightness < 0.72 && points.length >= 6) {
      return { spell: 'lightning', center, angle };
    }

    // 3. Vertical Line (Frost Nova): mostly vertical stroke
    if (height > width * 1.45 && straightness >= 0.72) {
      return { spell: 'frost', center, angle };
    }

    // 4. Default: Firebolt (Horizontal / Diagonal slash)
    return { spell: 'bolt', center, angle };
  }

  return { recognize };
})();
