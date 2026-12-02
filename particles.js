/**
 * Visual effects manager: particles, shockwave rings, floating grade text, screen flash & shake.
 */

export class EffectsManager {
  constructor() {
    this.particles = [];
    this.rings = [];
    this.floatingTexts = [];
    this.confetti = [];
    this.shakeTime = 0;
    this.shakeIntensity = 0;
    this.flashAlpha = 0;
    this.flashColor = '#ffffff';
  }

  clear() {
    this.particles.length = 0;
    this.rings.length = 0;
    this.floatingTexts.length = 0;
    this.confetti.length = 0;
    this.shakeTime = 0;
    this.shakeIntensity = 0;
    this.flashAlpha = 0;
  }

  triggerShake(intensity = 6, duration = 0.16) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  triggerFlash(color = '#ffffff', alpha = 0.25) {
    this.flashColor = color;
    this.flashAlpha = Math.max(this.flashAlpha, alpha);
  }

  spawnImpactBurst(x, y, color = '#ffd147', count = 14, speed = 260) {
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const mag = speed * (0.45 + Math.random() * 0.65);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * mag,
        vy: Math.sin(angle) * mag - 40,
        size: 2.5 + Math.random() * 4.5,
        color,
        alpha: 1,
        life: 0.28 + Math.random() * 0.22,
        maxLife: 0.5,
        gravity: 420
      });
    }
    this.rings.push({
      x,
      y,
      radius: 10,
      maxRadius: 68,
      color,
      alpha: 0.9,
      life: 0.26,
      maxLife: 0.26,
      lineWidth: 4
    });
  }

  spawnFloatingText(x, y, text, color = '#ffd147', scale = 1) {
    this.floatingTexts.push({
      x,
      y,
      vy: -54,
      text,
      color,
      scale,
      life: 0.85,
      maxLife: 0.85
    });
  }

  spawnConfetti(width, count = 70) {
    const palette = ['#ffd147', '#2ae8ff', '#ff4f6d', '#38f29b', '#c26dff', '#ffffff'];
    for (let i = 0; i < count; i += 1) {
      this.confetti.push({
        x: Math.random() * width,
        y: -20 - Math.random() * 180,
        vx: (Math.random() - 0.5) * 90,
        vy: 90 + Math.random() * 140,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 8,
        color: palette[i % palette.length],
        life: 3.8,
        maxLife: 3.8
      });
    }
  }

  update(dt) {
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeIntensity = 0;
    }

    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.9);
    }

    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.alpha = Math.max(0, p.life / p.maxLife);
    }

    for (let i = this.rings.length - 1; i >= 0; i -= 1) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.rings.splice(i, 1);
        continue;
      }
      const t = 1 - r.life / r.maxLife;
      r.radius = 10 + (r.maxRadius - 10) * (1 - Math.pow(1 - t, 3));
      r.alpha = 1 - t;
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i -= 1) {
      const f = this.floatingTexts[i];
      f.life -= dt;
      if (f.life <= 0) {
        this.floatingTexts.splice(i, 1);
        continue;
      }
      f.y += f.vy * dt;
      f.vy *= 0.94;
    }

    for (let i = this.confetti.length - 1; i >= 0; i -= 1) {
      const c = this.confetti[i];
      c.life -= dt;
      if (c.life <= 0) {
        this.confetti.splice(i, 1);
        continue;
      }
      c.x += c.vx * dt + Math.sin(c.life * 5) * 14 * dt;
      c.y += c.vy * dt;
      c.rot += c.vRot * dt;
    }
  }

  getShakeOffset() {
    if (this.shakeTime <= 0 || this.shakeIntensity <= 0) {
      return { x: 0, y: 0 };
    }
    const mag = this.shakeIntensity * Math.min(1, this.shakeTime / 0.14);
    return {
      x: (Math.random() * 2 - 1) * mag,
      y: (Math.random() * 2 - 1) * mag
    };
  }

  render(ctx, width, height) {
    for (const r of this.rings) {
      ctx.save();
      ctx.globalAlpha = r.alpha;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.lineWidth;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const c of this.confetti) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, c.life / 0.7);
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
      ctx.restore();
    }

    for (const f of this.floatingTexts) {
      const progress = 1 - f.life / f.maxLife;
      const alpha = progress < 0.7 ? 1 : 1 - (progress - 0.7) / 0.3;
      const pop = progress < 0.15 ? 0.8 + (progress / 0.15) * 0.32 : 1.12 - progress * 0.12;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(f.x, f.y);
      ctx.scale(f.scale * pop, f.scale * pop);
      ctx.font = '900 22px "Arial Black", "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(7, 10, 18, 0.9)';
      ctx.strokeText(f.text, 0, 0);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, 0, 0);
      ctx.restore();
    }

    if (this.flashAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = this.flashAlpha;
      ctx.fillStyle = this.flashColor;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  }
}
