window.SpellPainter = window.SpellPainter || {};

window.SpellPainter.Environment = class Environment {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.time = 0;
    this.stars = [];
    this.fireflies = [];
    this.bgIslands = [];
    this.init();
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    this.init();
  }

  init() {
    // Twinkling stars
    this.stars = Array.from({ length: 95 }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height * 0.75,
      r: 0.6 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
      speed: 1 + Math.random() * 2.5
    }));

    // Mystical floating fireflies / mana motes
    this.fireflies = Array.from({ length: 38 }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      vx: (Math.random() - 0.5) * 18,
      vy: -8 - Math.random() * 18,
      r: 1.5 + Math.random() * 2.5,
      phase: Math.random() * Math.PI * 2,
      color: Math.random() > 0.45 ? '#9b5de5' : '#e5b84b'
    }));

    // Distant floating islands
    this.bgIslands = [
      { xRatio: 0.14, yRatio: 0.24, w: 120, h: 42, bobOffset: 0, hasWaterfall: true, crystalColor: '#3a86ff' },
      { xRatio: 0.84, yRatio: 0.20, w: 145, h: 48, bobOffset: 2.1, hasWaterfall: false, crystalColor: '#c084fc' },
      { xRatio: 0.22, yRatio: 0.72, w: 85, h: 30, bobOffset: 4.0, hasWaterfall: false, crystalColor: '#4ade80' },
      { xRatio: 0.80, yRatio: 0.68, w: 100, h: 34, bobOffset: 1.2, hasWaterfall: true, crystalColor: '#e5b84b' }
    ];
  }

  update(dt) {
    this.time += dt;

    for (const f of this.fireflies) {
      f.x += f.vx * dt + Math.sin(this.time * 1.5 + f.phase) * 8 * dt;
      f.y += f.vy * dt;
      if (f.y < -10) {
        f.y = this.height + 10;
        f.x = Math.random() * this.width;
      }
      if (f.x < -10) f.x = this.width + 10;
      if (f.x > this.width + 10) f.x = -10;
    }
  }

  draw(ctx) {
    this.drawSkyAndAurora(ctx);
    this.drawStars(ctx);
    this.drawDistantMountains(ctx);
    this.drawFloatingIslands(ctx);
    this.drawSanctumArena(ctx);
    this.drawFireflies(ctx);
  }

  drawSkyAndAurora(ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, '#070514');
    grad.addColorStop(0.45, '#130d2a');
    grad.addColorStop(0.85, '#1c1238');
    grad.addColorStop(1, '#0b0818');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Soft mystical aurora glow
    ctx.save();
    const aurora = ctx.createRadialGradient(
      this.width * 0.5 + Math.sin(this.time * 0.25) * 80,
      this.height * 0.22,
      20,
      this.width * 0.5,
      this.height * 0.35,
      this.width * 0.6
    );
    aurora.addColorStop(0, 'rgba(155, 93, 229, 0.16)');
    aurora.addColorStop(0.5, 'rgba(58, 134, 255, 0.08)');
    aurora.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aurora;
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.restore();
  }

  drawStars(ctx) {
    for (const s of this.stars) {
      const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.time * s.speed + s.phase));
      ctx.fillStyle = `rgba(244, 239, 230, ${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawDistantMountains(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(14, 10, 28, 0.75)';
    ctx.beginPath();
    ctx.moveTo(0, this.height);
    const base = this.height * 0.82;
    ctx.lineTo(0, base);
    ctx.lineTo(this.width * 0.15, base - 70);
    ctx.lineTo(this.width * 0.32, base - 20);
    ctx.lineTo(this.width * 0.50, base - 95);
    ctx.lineTo(this.width * 0.68, base - 30);
    ctx.lineTo(this.width * 0.85, base - 80);
    ctx.lineTo(this.width, base - 25);
    ctx.lineTo(this.width, this.height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawFloatingIslands(ctx) {
    for (const isl of this.bgIslands) {
      const cx = isl.xRatio * this.width;
      const cy = isl.yRatio * this.height + Math.sin(this.time * 1.1 + isl.bobOffset) * 8;
      const w = isl.w;
      const h = isl.h;

      ctx.save();
      ctx.translate(cx, cy);

      // Waterfall
      if (isl.hasWaterfall) {
        const wfGrad = ctx.createLinearGradient(0, 0, 0, h * 2.4);
        wfGrad.addColorStop(0, 'rgba(96, 165, 250, 0.55)');
        wfGrad.addColorStop(1, 'rgba(96, 165, 250, 0)');
        ctx.fillStyle = wfGrad;
        ctx.fillRect(-6, 2, 12, h * 2.4);
      }

      // Rocky underside
      ctx.fillStyle = '#1b1430';
      ctx.beginPath();
      ctx.moveTo(-w * 0.48, 0);
      ctx.lineTo(w * 0.48, 0);
      ctx.lineTo(w * 0.2, h * 0.85);
      ctx.lineTo(0, h * 1.15);
      ctx.lineTo(-w * 0.22, h * 0.78);
      ctx.closePath();
      ctx.fill();

      // Mossy top cap
      ctx.fillStyle = '#2d4a43';
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.5, h * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glowing crystal spire
      ctx.shadowColor = isl.crystalColor;
      ctx.shadowBlur = 14;
      ctx.fillStyle = isl.crystalColor;
      ctx.beginPath();
      ctx.moveTo(-6, -2);
      ctx.lineTo(0, -24);
      ctx.lineTo(6, -2);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }

  drawSanctumArena(ctx) {
    const cx = this.width / 2;
    const cy = this.height / 2;
    const radius = Math.min(this.width, this.height) * 0.34;

    ctx.save();

    // Soft mystical ground glow
    const arenaGlow = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius * 1.15);
    arenaGlow.addColorStop(0, 'rgba(155, 93, 229, 0.14)');
    arenaGlow.addColorStop(0.7, 'rgba(58, 134, 255, 0.06)');
    arenaGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = arenaGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.15, 0, Math.PI * 2);
    ctx.fill();

    // Rotating outer arcane ring
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.time * 0.08);
    ctx.strokeStyle = 'rgba(229, 184, 75, 0.22)';
    ctx.lineWidth = 2;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Inner Sanctum rune circle
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-this.time * 0.12);
    ctx.strokeStyle = 'rgba(155, 93, 229, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.55, 0, Math.PI * 2);
    ctx.stroke();

    // Cardinal rune nodes
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const rx = Math.cos(a) * radius * 0.55;
      const ry = Math.sin(a) * radius * 0.55;
      ctx.fillStyle = 'rgba(229, 184, 75, 0.45)';
      ctx.beginPath();
      ctx.arc(rx, ry, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.restore();
  }

  drawFireflies(ctx) {
    for (const f of this.fireflies) {
      const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.time * 3 + f.phase));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.shadowColor = f.color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
};
