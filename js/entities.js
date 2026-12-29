window.SpellPainter = window.SpellPainter || {};

window.SpellPainter.Entities = (() => {
  class Player {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.vx = 0;
      this.vy = 0;
      this.radius = 18;
      this.maxSpeed = 270;
      this.accel = 1900;
      this.friction = 10;
      this.gravity = 1350;
      this.jumpForce = 560;
      this.onGround = false;
      this.hp = 100;
      this.maxHp = 100;
      this.mana = 100;
      this.maxMana = 100;
      this.manaRegen = 10;
      this.shieldTimer = 0;
      this.invulnTimer = 0;
      this.castTimer = 0;
      this.dashCooldown = 0;
      this.facing = 0;
      this.animTime = 0;
      this.isMoving = false;
    }

    triggerCast(angle) {
      this.castTimer = 0.28;
      if (typeof angle === 'number' && !Number.isNaN(angle)) {
        this.facing = angle;
      }
    }

    update(dt, keys, world, platforms, particles) {
      this.animTime += dt;

      let dx = 0;
      if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) dx += 1;

      this.isMoving = dx !== 0;

      if (this.isMoving) {
        this.vx += dx * this.accel * dt;
        this.facing = dx > 0 ? 0 : Math.PI;
      }

      // Jump on W, ArrowUp, or Space
      if ((keys['KeyW'] || keys['ArrowUp'] || keys['Space']) && this.onGround) {
        this.vy = -this.jumpForce;
        this.onGround = false;
        if (window.SpellPainter.Audio) window.SpellPainter.Audio.playJump();
        if (particles) particles.emit(this.x, this.y + this.radius, '#e5b84b', 8, 90, 3, 0.3);
      }

      // Horizontal friction & speed clamp
      const damp = Math.exp(-this.friction * dt);
      this.vx *= damp;
      if (Math.abs(this.vx) > this.maxSpeed) {
        this.vx = Math.sign(this.vx) * this.maxSpeed;
      }

      // Gravity
      this.vy += this.gravity * dt;
      if (this.vy > 900) this.vy = 900;

      // Move X & clamp to world
      this.x += this.vx * dt;
      const pad = this.radius + 10;
      this.x = Math.max(pad, Math.min(world.width - pad, this.x));

      // Move Y & resolve platform collisions
      const prevBottom = this.y + this.radius;
      this.y += this.vy * dt;
      this.onGround = false;

      if (platforms) {
        for (const p of platforms) {
          if (p.rune && p.activeTimer <= 0) continue;
          const withinX = this.x + this.radius * 0.6 > p.x && this.x - this.radius * 0.6 < p.x + p.w;
          if (withinX && this.vy >= 0 && prevBottom <= p.y + 10 && this.y + this.radius >= p.y) {
            this.y = p.y - this.radius;
            this.vy = 0;
            this.onGround = true;
            break;
          }
        }
      }

      // World floor fallback
      if (this.y + this.radius >= world.height - 20) {
        this.y = world.height - 20 - this.radius;
        this.vy = 0;
        this.onGround = true;
      }

      // Subtle movement trail sparkles
      if (particles && Math.abs(this.vx) > 60 && Math.random() < 0.35) {
        particles.emit(this.x, this.y + 10, '#9b5de5', 1, 25, 2.5, 0.35);
      }

      this.mana = Math.min(this.maxMana, this.mana + this.manaRegen * dt);
      if (this.shieldTimer > 0) this.shieldTimer -= dt;
      if (this.invulnTimer > 0) this.invulnTimer -= dt;
      if (this.castTimer > 0) this.castTimer -= dt;
      if (this.dashCooldown > 0) this.dashCooldown -= dt;
    }

    draw(ctx) {
      ctx.save();
      const bob = Math.sin(this.animTime * (this.isMoving ? 10 : 3.2)) * (this.isMoving ? 3 : 1.8);
      ctx.translate(this.x, this.y + bob);

      // Soft shadow beneath wizard
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 18 - bob, 14, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Arcane shield aura
      if (this.shieldTimer > 0) {
        ctx.strokeStyle = 'rgba(155, 93, 229, 0.85)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 13, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(155, 93, 229, 0.16)';
        ctx.fill();
      }

      const flash = this.invulnTimer > 0 && Math.floor(this.invulnTimer * 15) % 2 === 0;

      // Flowing wizard cloak
      ctx.fillStyle = flash ? '#ffffff' : '#3b246b';
      ctx.beginPath();
      ctx.moveTo(-14, 14);
      ctx.quadraticCurveTo(0, -18, 14, 14);
      ctx.quadraticCurveTo(0, 18, -14, 14);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#e5b84b';
      ctx.stroke();

      // Wizard head / hood glow
      ctx.fillStyle = flash ? '#ffffff' : '#1e1338';
      ctx.beginPath();
      ctx.arc(0, -4, 9, 0, Math.PI * 2);
      ctx.fill();

      // Glowing eyes
      const eyeOffsetX = Math.cos(this.facing) * 3;
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(-2.5 + eyeOffsetX, -4, 1.6, 0, Math.PI * 2);
      ctx.arc(2.5 + eyeOffsetX, -4, 1.6, 0, Math.PI * 2);
      ctx.fill();

      // Pointed wizard hat
      ctx.fillStyle = flash ? '#ffffff' : '#4c2c85';
      ctx.beginPath();
      ctx.ellipse(0, -11, 14, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-9, -11);
      ctx.lineTo(0, -29);
      ctx.lineTo(9, -11);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#e5b84b';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Hovering Arcane Staff & Orb
      const staffX = Math.cos(this.facing + 0.6) * 20;
      const staffY = Math.sin(this.facing + 0.6) * 14;
      ctx.strokeStyle = '#8c6d23';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(staffX, staffY + 12);
      ctx.lineTo(staffX, staffY - 14);
      ctx.stroke();

      const orbRadius = this.castTimer > 0 ? 6.5 : 4.5;
      ctx.shadowColor = this.castTimer > 0 ? '#facc15' : '#9b5de5';
      ctx.shadowBlur = this.castTimer > 0 ? 18 : 10;
      ctx.fillStyle = this.castTimer > 0 ? '#fef08a' : '#c084fc';
      ctx.beginPath();
      ctx.arc(staffX, staffY - 16, orbRadius, 0, Math.PI * 2);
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
