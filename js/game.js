(() => {
  const { Audio, ParticleSystem, Environment, GestureRecognizer, Entities } = window.SpellPainter;
  const { Player, Enemy, Projectile } = Entities;

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // UI Elements
  const hud = document.getElementById('hud');
  const spellbook = document.getElementById('spellbook');
  const mobileControls = document.getElementById('mobile-controls');
  const startScreen = document.getElementById('start-screen');
  const levelSelectScreen = document.getElementById('level-select-screen');
  const instructionsScreen = document.getElementById('instructions-screen');
  const pauseScreen = document.getElementById('pause-screen');
  const victoryScreen = document.getElementById('victory-screen');
  const gameoverScreen = document.getElementById('gameover-screen');

  const hpBar = document.getElementById('hp-bar');
  const hpText = document.getElementById('hp-text');
  const manaBar = document.getElementById('mana-bar');
  const manaText = document.getElementById('mana-text');
  const waveNumberEl = document.getElementById('wave-number');
  const timeNumberEl = document.getElementById('time-number');
  const scoreNumberEl = document.getElementById('score-number');
  const finalWaveEl = document.getElementById('final-wave');
  const finalScoreEl = document.getElementById('final-score');
  const victoryScoreEl = document.getElementById('victory-score');
  const victoryBonusEl = document.getElementById('victory-bonus');
  const btnNextLevel = document.getElementById('btn-next-level');

  const btnStart = document.getElementById('btn-start');
  const btnLevelSelect = document.getElementById('btn-level-select');
  const btnPlayLvl1 = document.getElementById('btn-play-lvl1');
  const btnPlayLvl2 = document.getElementById('btn-play-lvl2');
  const btnCloseLevels = document.getElementById('btn-close-levels');
  const btnInstructions = document.getElementById('btn-instructions');
  const btnCloseInstructions = document.getElementById('btn-close-instructions');
  const btnStartSound = document.getElementById('btn-start-sound');
  const btnResume = document.getElementById('btn-resume');
  const btnRestartPause = document.getElementById('btn-restart-pause');
  const btnPauseSound = document.getElementById('btn-pause-sound');
  const btnMainMenu = document.getElementById('btn-main-menu');
  const btnRestart = document.getElementById('btn-restart');
  const btnPause = document.getElementById('btn-pause');
  const btnMute = document.getElementById('btn-mute');

  let state = 'menu'; // menu | playing | paused | gameover
  let player = null;
  let enemies = [];
  let projectiles = [];
  let lightningBolts = [];
  let shockwaves = [];
  let hazards = [];
  let particles = new ParticleSystem();
  let environment = new Environment(window.innerWidth, window.innerHeight);

  const world = { width: 2200, height: 1000 };
  const camera = { x: 0, y: 0 };
  const portal = { x: 1020, y: 435, radius: 32 };
  const platforms = [
    { x: 650, y: 940, w: 900, h: 60, rune: null, activeTimer: Infinity },
    { x: 260, y: 780, w: 260, h: 22, rune: 'bolt', glyph: '—', color: '#ff6b35', activeTimer: 0 },
    { x: 680, y: 650, w: 280, h: 22, rune: 'lightning', glyph: '∧', color: '#facc15', activeTimer: 0 },
    { x: 1120, y: 740, w: 300, h: 22, rune: 'frost', glyph: '|', color: '#60a5fa', activeTimer: 0 },
    { x: 1560, y: 610, w: 260, h: 22, rune: 'shield', glyph: '○', color: '#9b5de5', activeTimer: 0 },
    { x: 900, y: 500, w: 240, h: 22, rune: 'lightning', glyph: '∧', color: '#facc15', activeTimer: 0 }
  ];

  let keys = {};
  let isDrawing = false;
  let strokePoints = [];
  let fadeStrokes = [];

  let score = 0;
  let wave = 1;
  let remainingTime = 90;
  let requiredSequence = [];
  let sequenceIndex = 0;
  let transitionAlpha = 0;
  let enemiesToSpawn = 0;
  let spawnTimer = 0;
  let lastTime = 0;

  const SPELL_COSTS = {
    bolt: 12,
    lightning: 24,
    frost: 22,
    shield: 28
  };

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    if (environment) environment.resize(canvas.width, canvas.height);
  }
  window.addEventListener('resize', resize);
  resize();

  function startGame(startLevel = 1) {
    Audio.init();
    Audio.startMusic();
    player = new Player(world.width / 2, world.height - 100);
    camera.x = Math.max(0, Math.min(world.width - canvas.width, player.x - canvas.width / 2));
    camera.y = Math.max(0, Math.min(world.height - canvas.height, player.y - canvas.height / 2));
    enemies = [];
    projectiles = [];
    lightningBolts = [];
    shockwaves = [];
    particles = new ParticleSystem();
    score = 0;
    wave = startLevel;
    startWave(startLevel);

    state = 'playing';
    startScreen.classList.add('hidden');
    if (levelSelectScreen) levelSelectScreen.classList.add('hidden');
    pauseScreen.classList.add('hidden');
    gameoverScreen.classList.add('hidden');
    hud.classList.remove('hidden');
    spellbook.classList.remove('hidden');
    if (mobileControls) mobileControls.classList.remove('hidden');
    updateHUD();
  }

  function startWave(w) {
    wave = w;
    transitionAlpha = 0.65;
    remainingTime = w === 1 ? 90 : Math.max(30, 55 - w * 5);
    enemiesToSpawn = w === 1 ? 4 : 5 + w * 3;
    spawnTimer = w === 1 ? 1.5 : 0.5;
    waveNumberEl.textContent = wave;
    Audio.playWave();
    const label = w === 1 ? 'Level 1: Sanctum Training' : `Level ${w}: Shifting Sanctum`;
    particles.addText(canvas.width / 2, canvas.height / 2 - 60, label, '#e5b84b', 24);

    // Level 2+: add moving arcane hazards, shifting geometry & rune seal challenge
    hazards = [];
    requiredSequence = [];
    sequenceIndex = 0;
    if (w >= 2) {
      requiredSequence = ['bolt', 'lightning', 'shield'];
      hazards = [
        { baseX: 520, baseY: 720, x: 520, y: 720, rangeX: 140, rangeY: 0, speed: 1.8, radius: 14 },
        { baseX: 980, baseY: 590, x: 980, y: 590, rangeX: 0, rangeY: 95, speed: 2.1, radius: 14 },
        { baseX: 1400, baseY: 660, x: 1400, y: 660, rangeX: 160, rangeY: 0, speed: 2.0, radius: 15 }
      ];
      for (let i = 0; i < platforms.length; i++) {
        const plat = platforms[i];
        if (plat.rune) {
          plat.baseX = plat.baseX ?? plat.x;
          plat.baseY = plat.baseY ?? plat.y;
          plat.shiftRange = i % 2 === 0 ? 75 : 45;
          plat.shiftYRange = i % 2 === 1 ? 35 : 0;
          plat.shiftSpeed = 1.2 + i * 0.15;
        }
      }
    }
  }

  function spawnEnemy() {
    const side = Math.floor(Math.random() * 4);
    let x = 0, y = 0;
    if (side === 0) { x = Math.random() * canvas.width; y = -30; }
    else if (side === 1) { x = canvas.width + 30; y = Math.random() * canvas.height; }
    else if (side === 2) { x = Math.random() * canvas.width; y = canvas.height + 30; }
    else { x = -30; y = Math.random() * canvas.height; }

    const roll = Math.random();
    let type = 'slime';
    if (wave >= 2 && roll > 0.55) type = 'goblin';
    if (wave >= 3 && roll > 0.78) type = 'wraith';
    if (wave >= 4 && roll > 0.90) type = 'golem';

    enemies.push(new Enemy(x, y, type, wave));
  }

  function highlightSpell(spell) {
    const el = document.querySelector(`.spell-item[data-spell="${spell}"]`);
    if (!el) return;
    el.classList.add('active-cast');
    setTimeout(() => el.classList.remove('active-cast'), 320);
  }

  function castSpell(result) {
    if (!result) return;
    const { spell, center, angle } = result;
    const cost = SPELL_COSTS[spell] || 15;

    if (player.mana < cost) {
      particles.addText(player.x, player.y - 30, 'Low Mana!', '#60a5fa', 14);
      return;
    }

    player.mana -= cost;
    player.triggerCast(angle);
    Audio.playCast(spell);
    highlightSpell(spell);
    score += 25; // Successful spell drawing bonus

    const spellNames = {
      bolt: '✨ Firebolt Cast!',
      lightning: '⚡ Lightning Cast!',
      frost: '❄️ Frost Nova Cast!',
      shield: '🛡️ Arcane Shield!'
    };
    particles.addText(player.x, player.y - 36, spellNames[spell] || 'Spell Cast!', '#fef08a', 15);

    // Advance Level 2+ Rune Seal Challenge
    if (requiredSequence.length > 0 && sequenceIndex < requiredSequence.length) {
      if (spell === requiredSequence[sequenceIndex]) {
        sequenceIndex++;
        if (sequenceIndex >= requiredSequence.length) {
          particles.addText(player.x, player.y - 58, '🔓 Portal Unsealed!', '#4ade80', 16);
        } else {
          particles.addText(player.x, player.y - 58, `Seal ${sequenceIndex}/${requiredSequence.length}`, '#c084fc', 14);
        }
      }
    }

    // Activate matching magical platforms
    let activatedAny = false;
    for (const plat of platforms) {
      if (plat.rune === spell) {
        plat.activeTimer = 8.0;
        activatedAny = true;
        score += 15; // Platform activation bonus
        particles.emit(plat.x + plat.w / 2, plat.y, plat.color, 16, 120, 4, 0.45);
        particles.addText(plat.x + plat.w / 2, plat.y - 16, `${spell.toUpperCase()} +15`, plat.color, 14);
      }
    }
    if (activatedAny) Audio.playPlatformActivate();

    if (spell === 'bolt') {
      projectiles.push(new Projectile(player.x, player.y, angle, 500, 38, '#ff6b35'));
      particles.emit(player.x, player.y, '#ff6b35', 10, 120, 4, 0.35);
    } else if (spell === 'lightning') {
      // Strike nearest enemy to the drawn rune (or player)
      let target = null;
      let bestDist = Infinity;
      for (const e of enemies) {
        const d = Math.hypot(e.x - center.x, e.y - center.y);
        if (d < bestDist) {
          bestDist = d;
          target = e;
        }
      }
      if (target) {
        lightningBolts.push({ x1: target.x, y1: 0, x2: target.x, y2: target.y, life: 0.22 });
        damageEnemy(target, 75, '#facc15');
        particles.emit(target.x, target.y, '#facc15', 18, 180, 5, 0.45);
      } else {
        lightningBolts.push({ x1: center.x, y1: 0, x2: center.x, y2: center.y, life: 0.22 });
        particles.emit(center.x, center.y, '#facc15', 12, 140, 4, 0.35);
      }
    } else if (spell === 'frost') {
      shockwaves.push({ x: player.x, y: player.y, radius: 10, maxRadius: 190, color: '#60a5fa', life: 0.35 });
      for (const e of enemies) {
        if (Math.hypot(e.x - player.x, e.y - player.y) <= 190) {
          e.slowTimer = 3.5;
          damageEnemy(e, 25, '#60a5fa');
        }
      }
    } else if (spell === 'shield') {
      player.shieldTimer = 3.0;
      shockwaves.push({ x: player.x, y: player.y, radius: 10, maxRadius: 140, color: '#9b5de5', life: 0.3 });
      for (const e of enemies) {
        const d = Math.hypot(e.x - player.x, e.y - player.y);
        if (d <= 140 && d > 0) {
          const pushAngle = Math.atan2(e.y - player.y, e.x - player.x);
          e.x += Math.cos(pushAngle) * 70;
          e.y += Math.sin(pushAngle) * 70;
          damageEnemy(e, 20, '#c084fc');
        }
      }
    }
  }

  function damageEnemy(enemy, amount, color = '#f4efe6') {
    enemy.hp -= amount;
    enemy.hitFlash = 0.12;
    Audio.playHit();
    particles.addText(enemy.x, enemy.y - enemy.radius - 6, `-${amount}`, color, 15);
  }

  function updateHUD() {
    if (!player) return;
    hpBar.style.width = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;
    hpText.textContent = `${Math.max(0, Math.ceil(player.hp))}/${player.maxHp}`;
    manaBar.style.width = `${Math.max(0, (player.mana / player.maxMana) * 100)}%`;
    manaText.textContent = `${Math.floor(player.mana)}/${player.maxMana}`;
    scoreNumberEl.textContent = score;
    if (timeNumberEl) {
      const mins = Math.floor(remainingTime / 60);
      const secs = Math.floor(remainingTime % 60);
      timeNumberEl.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      timeNumberEl.style.color = remainingTime <= 10 ? '#e63946' : '';
    }
  }

  function update(dt) {
    environment.update(dt);
    if (transitionAlpha > 0) {
      transitionAlpha = Math.max(0, transitionAlpha - dt * 1.1);
    }
    if (state !== 'playing') return;

    remainingTime = Math.max(0, remainingTime - dt);
    if (remainingTime <= 0) {
      triggerGameOver('Time Expired!');
      return;
    }

    player.update(dt, keys, world, platforms, particles);

    if (player.y > world.height + 60) {
      triggerGameOver('Fell into the Void!');
      return;
    }

    // Dynamic environmental wind gust in Level 2+ when airborne
    if (wave >= 2 && !player.onGround) {
      const wind = Math.sin(environment.time * 0.7) * 90;
      player.vx += wind * dt;
    }

    // Smooth camera follow clamped to world boundaries
    const targetCamX = player.x - canvas.width / 2;
    const targetCamY = player.y - canvas.height / 2;
    const maxCamX = Math.max(0, world.width - canvas.width);
    const maxCamY = Math.max(0, world.height - canvas.height);
    camera.x += (Math.max(0, Math.min(maxCamX, targetCamX)) - camera.x) * Math.min(1, dt * 8);
    camera.y += (Math.max(0, Math.min(maxCamY, targetCamY)) - camera.y) * Math.min(1, dt * 8);

    // Level Portal completion check (must unseal in Level 2+)
    const portalOpen = sequenceIndex >= requiredSequence.length;
    if (portalOpen && Math.hypot(player.x - portal.x, player.y - portal.y) < player.radius + portal.radius) {
      const timeBonus = Math.floor(remainingTime) * 5 + 250;
      score += timeBonus;
      particles.emit(portal.x, portal.y, '#e5b84b', 36, 200, 5, 0.7);
      Audio.playVictory();
      const unlocked = Number(localStorage.getItem('spellPainterUnlockedLevel') || 1);
      if (wave + 1 > unlocked) {
        localStorage.setItem('spellPainterUnlockedLevel', String(wave + 1));
      }
      state = 'victory';
      if (victoryScoreEl) victoryScoreEl.textContent = score;
      if (victoryBonusEl) victoryBonusEl.textContent = `+${timeBonus}`;
      if (btnNextLevel) btnNextLevel.textContent = `Unlock Level ${wave + 1} ▶`;
      victoryScreen.classList.remove('hidden');
      return;
    }

    // Wave spawning
    if (enemiesToSpawn > 0) {
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnEnemy();
        enemiesToSpawn--;
        spawnTimer = Math.max(0.45, 1.5 - wave * 0.08);
      }
    } else if (enemies.length === 0) {
      startWave(wave + 1);
    }

    // Projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.update(dt);
      if (p.life <= 0 || p.x < -50 || p.x > canvas.width + 50 || p.y < -50 || p.y > canvas.height + 50) {
        projectiles.splice(i, 1);
        continue;
      }
      for (let j = enemies.length - 1; j >= 0; j--) {
        const e = enemies[j];
        if (Math.hypot(p.x - e.x, p.y - e.y) < p.radius + e.radius) {
          damageEnemy(e, p.damage, '#ff9f1c');
          particles.emit(p.x, p.y, '#ff6b35', 12, 140, 4, 0.35);
          projectiles.splice(i, 1);
          break;
        }
      }
    }

    // Enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.hp <= 0) {
        score += e.score;
        particles.emit(e.x, e.y, e.color, 16, 150, 5, 0.45);
        enemies.splice(i, 1);
        continue;
      }

      e.update(dt, player);

      if (Math.hypot(e.x - player.x, e.y - player.y) < e.radius + player.radius) {
        if (player.shieldTimer <= 0 && player.invulnTimer <= 0) {
          player.hp -= e.damage;
          player.invulnTimer = 0.7;
          Audio.playPlayerHit();
          particles.emit(player.x, player.y, '#e63946', 14, 150, 4, 0.4);
          if (player.hp <= 0) {
            triggerGameOver();
            return;
          }
        }
      }
    }

    // Visual effects
    for (let i = lightningBolts.length - 1; i >= 0; i--) {
      lightningBolts[i].life -= dt;
      if (lightningBolts[i].life <= 0) lightningBolts.splice(i, 1);
    }
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const s = shockwaves[i];
      s.life -= dt;
      s.radius += (s.maxRadius / 0.35) * dt;
      if (s.life <= 0) shockwaves.splice(i, 1);
    }
    for (let i = fadeStrokes.length - 1; i >= 0; i--) {
      fadeStrokes[i].life -= dt;
      if (fadeStrokes[i].life <= 0) fadeStrokes.splice(i, 1);
    }

    for (const plat of platforms) {
      if (plat.rune && (plat.shiftRange || plat.shiftYRange)) {
        plat.x = plat.baseX + Math.sin(environment.time * plat.shiftSpeed) * (plat.shiftRange || 0);
        plat.y = plat.baseY + Math.cos(environment.time * plat.shiftSpeed) * (plat.shiftYRange || 0);
      }
      if (plat.rune && plat.activeTimer > 0) {
        const prev = plat.activeTimer;
        plat.activeTimer = Math.max(0, plat.activeTimer - dt);

        // Ambient glowing particles along active platform
        if (Math.random() < 0.28) {
          const px = plat.x + Math.random() * plat.w;
          particles.emit(px, plat.y + 4, plat.color, 1, 35, 2.8, 0.45);
        }

        // Dissolve burst when disappearing
        if (prev > 0 && plat.activeTimer === 0) {
          particles.emit(plat.x + plat.w / 2, plat.y + plat.h / 2, plat.color, 14, 95, 3.5, 0.4);
        }
      }
    }

    // Moving hazards (Level 2+)
    for (const h of hazards) {
      h.x = h.baseX + Math.sin(environment.time * h.speed) * h.rangeX;
      h.y = h.baseY + Math.cos(environment.time * h.speed) * h.rangeY;
      if (Math.hypot(h.x - player.x, h.y - player.y) < h.radius + player.radius) {
        if (player.shieldTimer <= 0 && player.invulnTimer <= 0) {
          player.hp -= 15;
          player.invulnTimer = 0.7;
          Audio.playPlayerHit();
          particles.emit(player.x, player.y, '#e63946', 14, 150, 4, 0.4);
          if (player.hp <= 0) {
            triggerGameOver();
            return;
          }
        }
      }
    }

    particles.update(dt);
    updateHUD();
  }

  function triggerGameOver(reason = 'Your arcane light has faded.') {
    state = 'gameover';
    Audio.stopMusic();
    Audio.playGameOver();
    const best = Math.max(score, Number(localStorage.getItem('spellPainterBestScore') || 0));
    localStorage.setItem('spellPainterBestScore', String(best));
    finalWaveEl.textContent = wave;
    finalScoreEl.textContent = `${score} (Best: ${best})`;
    const sub = gameoverScreen.querySelector('.subtitle');
    if (sub) sub.textContent = reason;
    hud.classList.add('hidden');
    spellbook.classList.add('hidden');
    if (mobileControls) mobileControls.classList.add('hidden');
    gameoverScreen.classList.remove('hidden');
  }

  function drawBackground() {
    environment.draw(ctx);
  }

  function draw() {
    drawBackground();
    if (state === 'menu') return;

    ctx.save();
    ctx.translate(-camera.x, -camera.y);

    // Level 1 beginner-friendly tutorial hints & objective
    if (wave === 1) {
      ctx.save();
      ctx.font = "600 15px 'Segoe UI', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(244, 239, 230, 0.72)';
      ctx.fillText('Objective: Paint runes (—  ∧  |  ○) to summon platforms & reach the Sanctum Portal!', world.width / 2, 360);
      ctx.font = "13px 'Segoe UI', sans-serif";
      ctx.fillStyle = 'rgba(229, 184, 75, 0.75)';
      ctx.fillText('Use A / D to move  •  W / Space to jump onto summoned platforms', world.width / 2, 386);
      ctx.restore();
    }

    // Draw Sanctum Portal destination
    const portalOpen = sequenceIndex >= requiredSequence.length;
    ctx.save();
    ctx.translate(portal.x, portal.y);
    ctx.shadowColor = portalOpen ? '#e5b84b' : '#e63946';
    ctx.shadowBlur = 22;
    ctx.strokeStyle = portalOpen ? '#e5b84b' : '#e63946';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, portal.radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = portalOpen ? 'rgba(155, 93, 229, 0.35)' : 'rgba(230, 57, 70, 0.18)';
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.font = "bold 12px 'Segoe UI', sans-serif";
    ctx.textAlign = 'center';
    ctx.fillStyle = portalOpen ? '#fef08a' : '#f87171';
    if (portalOpen) {
      ctx.fillText('PORTAL', 0, -portal.radius - 10);
    } else {
      const glyphMap = { bolt: '—', lightning: '∧', frost: '|', shield: '○' };
      const seqText = requiredSequence.map((s, i) => (i < sequenceIndex ? '✓' : glyphMap[s])).join('  ');
      ctx.fillText(`SEALED: ${seqText}`, 0, -portal.radius - 10);
    }
    ctx.restore();

    // Draw platforms (magical rune platforms only appear while active)
    for (const plat of platforms) {
      if (plat.rune && plat.activeTimer <= 0) continue;

      ctx.save();
      if (plat.rune) {
        const age = 8.0 - plat.activeTimer;
        const appearProgress = Math.min(1, age / 0.28);
        const disappearAlpha = plat.activeTimer < 1.5 ? Math.max(0, plat.activeTimer / 1.5) : 1;

        const cx = plat.x + plat.w / 2;
        const cy = plat.y + plat.h / 2;
        ctx.translate(cx, cy);
        ctx.scale(appearProgress, 0.6 + 0.4 * appearProgress);
        ctx.translate(-cx, -cy);
        ctx.globalAlpha = appearProgress * disappearAlpha;

        ctx.fillStyle = '#22183a';
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);

        ctx.fillStyle = plat.color;
        ctx.shadowColor = plat.color;
        ctx.shadowBlur = 16;
        ctx.fillRect(plat.x, plat.y, plat.w, 6);
        ctx.strokeStyle = plat.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);

        // Draw rune glyph in center of platform
        ctx.shadowBlur = 0;
        ctx.font = "bold 14px 'Segoe UI', sans-serif";
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(plat.glyph, plat.x + plat.w / 2, plat.y + 17);
      } else {
        ctx.fillStyle = '#22183a';
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.fillStyle = '#4c2c85';
        ctx.fillRect(plat.x, plat.y, plat.w, 6);
        ctx.strokeStyle = 'rgba(229, 184, 75, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
      }
      ctx.restore();
    }

    for (const s of shockwaves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, s.life / 0.35);
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const e of enemies) e.draw(ctx);
    for (const h of hazards) {
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.shadowColor = '#e63946';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.arc(0, 0, h.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
    for (const p of projectiles) p.draw(ctx);
    if (player) player.draw(ctx);

    for (const b of lightningBolts) {
      ctx.save();
      ctx.strokeStyle = '#fef08a';
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      const midX = (b.x1 + b.x2) / 2 + (Math.random() - 0.5) * 30;
      const midY = (b.y1 + b.y2) / 2;
      ctx.lineTo(midX, midY);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.restore();
    }

    particles.draw(ctx);

    // Draw fading released strokes
    for (const fs of fadeStrokes) {
      drawRuneStroke(fs.points, Math.max(0, fs.life / 0.35));
    }

    // Draw active painted rune stroke + live glyph preview
    if (isDrawing && strokePoints.length > 1) {
      drawRuneStroke(strokePoints, 1);
      const preview = GestureRecognizer.recognize(strokePoints);
      if (preview) {
        const lastPt = strokePoints[strokePoints.length - 1];
        ctx.save();
        ctx.font = "bold 13px 'Segoe UI', sans-serif";
        ctx.fillStyle = '#fef08a';
        ctx.shadowColor = '#9b5de5';
        ctx.shadowBlur = 8;
        ctx.fillText(preview.spell.toUpperCase(), lastPt.x + 14, lastPt.y - 10);
        ctx.restore();
      }
    }

    ctx.restore();

    // Screen-wide arcane level transition flash
    if (transitionAlpha > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(155, 93, 229, ${transitionAlpha})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
  }

  function drawRuneStroke(points, alpha) {
    if (points.length < 2) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Outer arcane aura
    ctx.strokeStyle = '#9b5de5';
    ctx.shadowColor = '#9b5de5';
    ctx.shadowBlur = 16;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
    ctx.stroke();

    // Inner golden core
    ctx.strokeStyle = '#fef08a';
    ctx.shadowBlur = 0;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();

    // Screen-wide arcane level transition flash
    if (transitionAlpha > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(155, 93, 229, ${transitionAlpha})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
  }

  function loop(timestamp) {
    const dt = Math.min(0.05, (timestamp - lastTime) / 1000 || 0);
    lastTime = timestamp;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // Input Listeners
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'Escape' && (state === 'playing' || state === 'paused')) {
      togglePause();
    }
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left + camera.x,
      y: clientY - rect.top + camera.y
    };
  }

  function onPointerDown(e) {
    if (state !== 'playing') return;
    isDrawing = true;
    strokePoints = [getPos(e)];
  }

  function onPointerMove(e) {
    if (!isDrawing || state !== 'playing') return;
    const pt = getPos(e);
    const last = strokePoints[strokePoints.length - 1];
    if (Math.hypot(pt.x - last.x, pt.y - last.y) > 5) {
      strokePoints.push(pt);
      if (Math.random() < 0.35) Audio.playDrawTick();
      if (Math.random() < 0.45) {
        particles.emit(pt.x, pt.y, '#e5b84b', 1, 35, 2.5, 0.28);
      }
    }
  }

  function onPointerUp() {
    if (!isDrawing || state !== 'playing') return;
    isDrawing = false;
    const result = GestureRecognizer.recognize(strokePoints);
    if (result) {
      castSpell(result);
    } else if (strokePoints.length >= 2) {
      const last = strokePoints[strokePoints.length - 1];
      particles.addText(last.x, last.y - 14, 'Draw a larger rune! (—, ∧, |, ○)', '#f87171', 13);
    }
    if (strokePoints.length > 1) {
      fadeStrokes.push({ points: strokePoints.slice(), life: 0.35 });
    }
    strokePoints = [];
  }

  canvas.addEventListener('mousedown', onPointerDown);
  window.addEventListener('mousemove', onPointerMove);
  window.addEventListener('mouseup', onPointerUp);

  canvas.addEventListener('touchstart', (e) => { e.preventDefault(); onPointerDown(e); }, { passive: false });
  window.addEventListener('touchmove', (e) => { if (isDrawing) e.preventDefault(); onPointerMove(e); }, { passive: false });
  window.addEventListener('touchend', onPointerUp);

  function togglePause() {
    if (state === 'playing') {
      state = 'paused';
      pauseScreen.classList.remove('hidden');
    } else if (state === 'paused') {
      state = 'playing';
      pauseScreen.classList.add('hidden');
    }
  }

  function syncSoundButtons() {
    const muted = Audio.isMuted();
    const label = muted ? '🔇 Sound: Off' : '🔊 Sound: On';
    btnMute.textContent = muted ? '🔇' : '🔊';
    if (btnStartSound) btnStartSound.textContent = label;
    if (btnPauseSound) btnPauseSound.textContent = label;
  }

  function refreshLevelButtons() {
    const unlocked = Number(localStorage.getItem('spellPainterUnlockedLevel') || 1);
    if (btnPlayLvl2) {
      if (unlocked >= 2) {
        btnPlayLvl2.textContent = '▶ Level 2: Shifting Sanctum';
        btnPlayLvl2.disabled = false;
        btnPlayLvl2.style.opacity = '1';
      } else {
        btnPlayLvl2.textContent = '🔒 Level 2 (Complete Level 1)';
        btnPlayLvl2.disabled = true;
        btnPlayLvl2.style.opacity = '0.5';
      }
    }
  }

  btnStart.addEventListener('click', () => startGame(1));
  if (btnLevelSelect) {
    btnLevelSelect.addEventListener('click', () => {
      refreshLevelButtons();
      startScreen.classList.add('hidden');
      levelSelectScreen.classList.remove('hidden');
    });
  }
  if (btnPlayLvl1) btnPlayLvl1.addEventListener('click', () => startGame(1));
  if (btnPlayLvl2) btnPlayLvl2.addEventListener('click', () => startGame(2));
  if (btnCloseLevels) {
    btnCloseLevels.addEventListener('click', () => {
      levelSelectScreen.classList.add('hidden');
      startScreen.classList.remove('hidden');
    });
  }
  if (btnNextLevel) {
    btnNextLevel.addEventListener('click', () => {
      victoryScreen.classList.add('hidden');
      state = 'playing';
      player.x = world.width / 2;
      player.y = world.height - 100;
      player.vx = 0;
      player.vy = 0;
      player.hp = player.maxHp;
      player.mana = player.maxMana;
      startWave(wave + 1);
    });
  }
  btnInstructions.addEventListener('click', () => {
    startScreen.classList.add('hidden');
    instructionsScreen.classList.remove('hidden');
  });
  btnCloseInstructions.addEventListener('click', () => {
    instructionsScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
  });
  btnStartSound.addEventListener('click', () => {
    Audio.toggleMute();
    syncSoundButtons();
  });
  btnRestart.addEventListener('click', startGame);
  btnRestartPause.addEventListener('click', startGame);
  if (btnPauseSound) {
    btnPauseSound.addEventListener('click', () => {
      Audio.toggleMute();
      syncSoundButtons();
    });
  }
  if (btnMainMenu) {
    btnMainMenu.addEventListener('click', () => {
      state = 'menu';
      Audio.stopMusic();
      pauseScreen.classList.add('hidden');
      hud.classList.add('hidden');
      spellbook.classList.add('hidden');
      if (mobileControls) mobileControls.classList.add('hidden');
      startScreen.classList.remove('hidden');
    });
  }
  btnResume.addEventListener('click', togglePause);
  function bindTouchKey(id, code) {
    const el = document.getElementById(id);
    if (!el) return;
    const press = (e) => { e.preventDefault(); keys[code] = true; };
    const release = (e) => { e.preventDefault(); keys[code] = false; };
    el.addEventListener('touchstart', press, { passive: false });
    el.addEventListener('touchend', release, { passive: false });
    el.addEventListener('touchcancel', release, { passive: false });
    el.addEventListener('mousedown', press);
    el.addEventListener('mouseup', release);
    el.addEventListener('mouseleave', release);
  }
  bindTouchKey('btn-touch-left', 'ArrowLeft');
  bindTouchKey('btn-touch-right', 'ArrowRight');
  bindTouchKey('btn-touch-jump', 'Space');

  btnPause.addEventListener('click', togglePause);
  btnMute.addEventListener('click', () => {
    Audio.toggleMute();
    syncSoundButtons();
  });
})();
