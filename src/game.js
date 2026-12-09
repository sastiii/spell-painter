(() => {
  'use strict';

  const canvas = document.querySelector('#game');
  const ctx = canvas.getContext('2d');
  const $ = (id) => document.getElementById(id);

  const ui = {
    timer: $('timer'),
    score: $('score'),
    runes: $('runes'),
    stage: $('stageName'),
    tag: $('levelTag'),
    overlay: $('overlay'),
    title: $('overlayTitle'),
    text: $('overlayText'),
    start: $('startBtn'),
    sound: $('soundBtn'),
    clear: $('clearBtn'),
    restart: $('restartBtn')
  };

  const W = canvas.width;
  const H = canvas.height;

  const levels = [
    {
      name: 'First strokes',
      time: 60,
      runes: 3,
      spawn: { x: 70, y: 430 },
      goal: { x: 850, y: 420 },
      platforms: [
        [0, 480, 250, 60],
        [390, 480, 210, 60],
        [740, 480, 220, 60]
      ],
      hazards: [],
      moving: false
    },
    {
      name: 'Shifting script',
      time: 48,
      runes: 4,
      spawn: { x: 65, y: 430 },
      goal: { x: 865, y: 390 },
      platforms: [
        [0, 480, 180, 60],
        [330, 470, 140, 70],
        [610, 480, 140, 60],
        [810, 450, 150, 90]
      ],
      hazards: [
        [475, 455, 70, 25],
        [745, 455, 50, 25]
      ],
      moving: true
    },
    {
      name: 'Vanishing bridge',
      time: 45,
      runes: 4,
      spawn: { x: 65, y: 430 },
      goal: { x: 875, y: 390 },
      platforms: [
        [0, 480, 170, 60],
        [280, 455, 125, 25],
        [500, 420, 125, 25],
        [735, 455, 225, 85]
      ],
      hazards: [
        [430, 485, 70, 25]
      ],
      moving: false,
      vanishing: true
    },
    {
      name: 'Shifting chambers',
      time: 45,
      runes: 4,
      spawn: { x: 65, y: 430 },
      goal: { x: 875, y: 390 },
      platforms: [
        [0, 480, 170, 60],
        [300, 440, 130, 25],
        [550, 390, 130, 25],
        [790, 450, 170, 90]
      ],
      hazards: [
        [455, 475, 65, 25],
        [700, 440, 45, 25]
      ],
      moving: true,
      movingHazards: true
    },
    {
      name: 'Master spell trial',
      time: 55,
      runes: 5,
      spawn: { x: 65, y: 430 },
      goal: { x: 885, y: 390 },
      platforms: [
        [0, 480, 150, 60],
        [260, 450, 100, 25],
        [475, 410, 100, 25],
        [690, 450, 100, 25],
        [820, 450, 140, 90]
      ],
      hazards: [
        [390, 480, 65, 25],
        [610, 480, 65, 25]
      ],
      moving: true,
      movingHazards: true,
      vanishing: true
    }
  ];

  let level = 0;
  let player;
  let platforms = [];
  let hazards = [];
  let goal;
  let keys = {};
  let drawing = false;
  let stroke = [];
  let runes = 0;
  let score = 0;
  let time = 60;
  let elapsed = 0;
  let last = 0;
  let rafId = 0;
  let active = false;
  let state = 'ready';
  let sound = true;
  let audioCtx = null;

  function playTone(freq, duration, type = 'sine', gainValue = 0.05) {
    if (!sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(gainValue, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_) {
      // Ignore audio failures when AudioContext is unavailable or blocked.
    }
  }

  function reset() {
    const l = levels[level];
    const lastIdx = l.platforms.length - 1;
    player = {
      x: l.spawn.x,
      y: l.spawn.y,
      w: 28,
      h: 38,
      vx: 0,
      vy: 0,
      ground: false
    };
    platforms = l.platforms.map((p, i) => ({
      x: p[0],
      y: p[1],
      w: p[2],
      h: p[3],
      life: l.vanishing && i > 0 && i < lastIdx ? 9 + i * 2 : Infinity,
      baseY: p[1],
      baseX: p[0],
      phase: i,
      isRune: false
    }));
    hazards = l.hazards.map((p, i) => ({
      x: p[0],
      y: p[1],
      w: p[2],
      h: p[3],
      baseX: p[0],
      phase: i
    }));
    goal = { ...l.goal, r: 23 };
    runes = l.runes;
    time = l.time;
    elapsed = 0;
    score = 0;
    stroke = [];
    drawing = false;
    keys = {};
    ui.tag.textContent = `LEVEL ${level + 1}`;
    ui.stage.textContent = l.name;
    updateHud();
  }

  function updateHud() {
    ui.timer.textContent = Math.max(0, time).toFixed(1);
    ui.score.textContent = String(score).padStart(3, '0');
    ui.runes.textContent = runes;
  }

  function begin() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    reset();
    active = true;
    state = 'playing';
    ui.overlay.classList.add('hidden');
    last = performance.now();
    draw();
    rafId = requestAnimationFrame(loop);
  }

  function end(win) {
    active = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    drawing = false;
    stroke = [];
    keys = {};
    state = win ? 'won' : 'lost';
    ui.overlay.classList.remove('hidden');
    ui.title.textContent = win
      ? (level === levels.length - 1 ? 'All trials complete!' : 'Trial complete!')
      : 'The spell faded';
    ui.text.textContent = win
      ? (level === levels.length - 1
          ? 'You conquered all five spell trials. Excellent work!'
          : `Level ${level + 1} complete. The next trial awaits.`)
      : 'The portal is still waiting. Clear your rune and try again.';
    ui.start.textContent = win && level < levels.length - 1
      ? 'Next level →'
      : win
        ? 'Play again ↻'
        : 'Try again ↻';
    playTone(win ? 587 : 196, win ? 0.24 : 0.28, win ? 'triangle' : 'sawtooth', 0.06);
  }

  ui.start.addEventListener('click', () => {
    if (state === 'won') {
      level = level < levels.length - 1 ? level + 1 : 0;
    }
    begin();
  });

  ui.restart.addEventListener('click', begin);

  ui.clear.addEventListener('click', () => {
    stroke = [];
    drawing = false;
    platforms = platforms.filter((p) => !p.isRune);
    if (!active) draw();
  });

  ui.sound.addEventListener('click', () => {
    sound = !sound;
    ui.sound.textContent = sound ? '♫' : '♪';
    ui.sound.setAttribute('aria-pressed', String(sound));
  });

  function pos(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) * W) / r.width,
      y: ((e.clientY - r.top) * H) / r.height
    };
  }

  function finishStroke() {
    if (!drawing) return;
    drawing = false;
    if (stroke.length > 3 && runes > 0) {
      const xs = stroke.map((p) => p.x);
      const ys = stroke.map((p) => p.y);
      const rawX = Math.min(...xs);
      const rawY = Math.min(...ys);
      const rawW = Math.max(...xs) - rawX;
      if (rawW > 40) {
        const runeW = Math.min(250, rawW);
        const runeX = Math.max(0, Math.min(W - runeW, rawX));
        const runeY = Math.max(80, Math.min(H - 75, rawY));
        platforms.push({
          x: runeX,
          y: runeY,
          w: runeW,
          h: 12,
          life: 8,
          baseY: runeY,
          baseX: runeX,
          phase: 0,
          isRune: true
        });
        runes--;
        score += 10;
        updateHud();
        playTone(440, 0.12, 'sine', 0.05);
      }
    }
    stroke = [];
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (!active || runes <= 0) return;
    drawing = true;
    stroke = [pos(e)];
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (_) {
      // Ignore synthetic events without an active pointer capture target.
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (drawing) stroke.push(pos(e));
  });

  canvas.addEventListener('pointerup', finishStroke);
  canvas.addEventListener('pointercancel', () => {
    drawing = false;
    stroke = [];
  });

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    keys[k] = true;
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
      e.preventDefault();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
  });

  window.addEventListener('blur', () => {
    keys = {};
  });

  function respawn(penalty) {
    const l = levels[level];
    player.x = l.spawn.x;
    player.y = l.spawn.y;
    player.vx = 0;
    player.vy = 0;
    player.ground = false;
    time -= penalty;
    playTone(170, 0.18, 'sawtooth', 0.05);
  }

  function update(dt) {
    if (!active) return;

    elapsed += dt;
    time -= dt;
    if (time <= 0) {
      time = 0;
      updateHud();
      end(false);
      return;
    }

    const l = levels[level];
    if (l.moving) {
      platforms.forEach((p) => {
        if (!p.isRune && p.baseY <= 470) {
          p.y = p.baseY + Math.sin(elapsed * 1.54 + p.baseX) * 22;
        }
      });
    }

    if (l.movingHazards) {
      hazards.forEach((h) => {
        h.x = h.baseX + Math.sin(elapsed * 1.92 + h.phase * 1.7) * 38;
      });
    }

    platforms = platforms.filter((p) => {
      if (p.life !== Infinity) p.life -= dt;
      return p.life > 0;
    });

    const speed = 230;
    if (keys.a || keys.arrowleft) {
      player.vx = -speed;
    } else if (keys.d || keys.arrowright) {
      player.vx = speed;
    } else {
      player.vx *= 0.8;
    }

    if ((keys.w || keys.arrowup || keys[' ']) && player.ground) {
      player.vy = -440;
      player.ground = false;
      playTone(330, 0.09, 'triangle', 0.04);
    }

    player.vy += 1050 * dt;
    const oldY = player.y;
    player.x = Math.max(0, Math.min(W - player.w, player.x + player.vx * dt));
    player.y += player.vy * dt;
    player.ground = false;

    for (const p of platforms) {
      if (
        player.vy >= 0 &&
        oldY + player.h <= p.y + 10 &&
        player.y + player.h >= p.y &&
        player.x + player.w > p.x &&
        player.x < p.x + p.w
      ) {
        player.y = p.y - player.h;
        player.vy = 0;
        player.ground = true;
      }
    }

    for (const h of hazards) {
      if (hit(player, h)) {
        respawn(3);
        break;
      }
    }

    if (player.y > H + 30) {
      respawn(2);
    }

    if (time <= 0) {
      time = 0;
      updateHud();
      end(false);
      return;
    }

    if (Math.hypot(player.x + player.w / 2 - goal.x, player.y + player.h / 2 - goal.y) < goal.r + 18) {
      score += Math.ceil(time * 2);
      updateHud();
      end(true);
      return;
    }

    updateHud();
  }

  function hit(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#17172a');
    g.addColorStop(1, '#10111c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#27283b';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#242339';
    ctx.fillRect(0, 510, W, 30);

    platforms.forEach((p) => {
      const alpha = p.life !== Infinity && p.life < 2.5 ? Math.max(0.25, p.life / 2.5) : 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.life === Infinity ? '#3c365a' : p.isRune ? '#7b5ce4' : '#5b4ca8';
      ctx.shadowColor = p.life === Infinity ? '#6d5aa8' : '#a78bfa';
      ctx.shadowBlur = 12;
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.restore();
    });

    hazards.forEach((h) => {
      ctx.fillStyle = '#f06a9b';
      ctx.fillRect(h.x, h.y, h.w, h.h);
      ctx.fillStyle = '#ffb0cb';
      ctx.fillRect(h.x, h.y, h.w, 4);
    });

    ctx.beginPath();
    ctx.arc(goal.x, goal.y, goal.r + 5, 0, Math.PI * 2);
    ctx.strokeStyle = '#6ee7f5';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#6ee7f5';
    ctx.shadowBlur = 18;
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.beginPath();
    ctx.arc(goal.x, goal.y, goal.r - 7, 0, Math.PI * 2);
    ctx.fillStyle = '#8af3ff33';
    ctx.fill();

    ctx.fillStyle = '#b9a6ff';
    ctx.fillRect(player.x, player.y, player.w, player.h);
    ctx.fillStyle = '#f4eaff';
    ctx.fillRect(player.x + 6, player.y + 9, 5, 5);
    ctx.fillRect(player.x + 18, player.y + 9, 5, 5);

    if (stroke.length) {
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      stroke.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
      ctx.strokeStyle = '#b7a0ff';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.shadowColor = '#a78bfa';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }

    ctx.fillStyle = '#9b96b1';
    ctx.font = '12px monospace';
    ctx.fillText('PORTAL', goal.x - 22, goal.y + 42);
  }

  function loop(now) {
    if (!active) return;
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    update(dt);
    draw();
    if (active) {
      rafId = requestAnimationFrame(loop);
    }
  }

  reset();
  draw();
})();
