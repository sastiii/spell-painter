(() => {
  'use strict';
  const canvas = document.querySelector('#game');
  const clearBtn = document.getElementById('clearBtn');
  let platforms = [];
  let drawing = false;
  let stroke = [];
  canvas.addEventListener('pointercancel', () => { drawing = false; stroke = []; });
  clearBtn.addEventListener('click', () => {
    stroke = [];
    drawing = false;
    platforms = platforms.filter((p) => !p.isRune);
  });
})();
