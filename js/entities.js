window.SpellPainter = window.SpellPainter || {};

window.SpellPainter.Entities = (() => {
  class Player {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.radius = 18;
      this.speed = 210;
      this.hp = 100;
      this.maxHp = 100;
      this.mana = 100;
      this.maxMana = 100;
      this.manaRegen = 16;
      this.shieldTimer = 0;
      this.invulnTimer = 0;
      this.facing = 0;
    }

    update(dt, keys, bounds) {
      let dx = 0;
      let dy = 0;
      if (keys['KeyW'] || keys['ArrowUp']) dy -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) dy += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) dx += 1;

      if (dx !== 0 || dy !== 0) {
        const len = Math.hypot(dx, dy);
        dx /= len;
        dy /= len;
        this.x += dx * this.speed * dt;
        this.y += dy * this.speed * dt;
        this.facing = Math.atan2(dy, dx);
      }

      const pad = this.radius + 10;
      this.x = Math.max(pad, Math.min(bounds.width - pad, this.x));
      this.y = Math.max(pad + 60, Math.min(bounds.height - pad, this.y));

      this.mana = Math.min(this.maxMana, this.mana + this.manaRegen * dt);
      if (this.shieldTimer > 0) this.shieldTimer -= dt;
      if (this.invulnTimer > 0) this.invulnTimer -= dt;
    }

    draw(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);

      // Arcane shield aura
      if (this.shieldTimer > 0) {
        ctx.strokeStyle = 'rgba(155, 93, 229, 0.85)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(155, 93, 229, 0.16)';
        ctx.fill();
      }

      // Cloak / body
      ctx.fillStyle = this.invulnTimer > 0 && Math.floor(this.invulnTimer * 15) % 2 === 0
        ? '#ffffff'
        : '#3b246b';
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#e5b84b';
      ctx.stroke();

      // Wizard hat / core glow
      ctx.fillStyle = '#e5b84b';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  const ENEMY_TYPES = {
    slime: { radius: 15, speed: 75, hp: 30, damage: 10, score: 25, color: '#4ade80' },
    goblin: { radius: 16, speed: 120, hp: 45, damage: 15, score: 45, color: '#facc15' },
    wraith: { radius: 18, speed: 100, hp: 70, damage: 20, score: 75, color: '#c084fc' },
    golem: { radius: 26, speed: 55, hp: 150, damage: 30, score: 140, color: '#f87171' }
  };

  class Enemy {
    constructor(x, y, type, waveScale = 1) {
      const cfg = ENEMY_TYPES[type] || ENEMY_TYPES.slime;
      this.x = x;
      this.y = y;
      this.type = type;
      this.radius = cfg.radius;
      this.baseSpeed = cfg.speed * (1 + (waveScale - 1) * 0.05);
      this.hp = Math.round(cfg.hp * (1 + (waveScale - 1) * 0.15));
      this.maxHp = this.hp;
      this.damage = cfg.damage;
      this.score = cfg.score;
      this.color = cfg.color;
      this.slowTimer = 0;
      this.hitFlash = 0;
    }

    update(dt, target) {
      const angle = Math.atan2(target.y - this.y, target.x - this.x);
      const speed = this.slowTimer > 0 ? this.baseSpeed * 0.4 : this.baseSpeed;
      this.x += Math.cos(angle) * speed * dt;
      this.y += Math.sin(angle) * speed * dt;

      if (this.slowTimer > 0) this.slowTimer -= dt;
      if (this.hitFlash > 0) this.hitFlash -= dt;
    }

    draw(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);

      ctx.fillStyle = this.hitFlash > 0 ? '#ffffff' : (this.slowTimer > 0 ? '#60a5fa' : this.color);
      ctx.beginPath();
      ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(0,0,0,0.6)';
      ctx.stroke();

      // HP bar if damaged
      if (this.hp < this.maxHp) {
        const w = this.radius * 2;
        const h = 4;
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(-w / 2, -this.radius - 10, w, h);
        ctx.fillStyle = '#e63946';
        ctx.fillRect(-w / 2, -this.radius - 10, w * (this.hp / this.maxHp), h);
      }

      ctx.restore();
    }
  }

  class Projectile {
    constructor(x, y, angle, speed = 460, damage = 35, color = '#ff6b35') {
      this.x = x;
      this.y = y;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.radius = 9;
      this.damage = damage;
      this.color = color;
      this.life = 2.0;
    }

    update(dt) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.life -= dt;
    }

    draw(ctx) {
      ctx.save();
      ctx.shadowColor = this.color;
      ctx.shadowBlur = 14;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff5d6';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  return { Player, Enemy, Projectile };
})();
