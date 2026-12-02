/**
 * Parallax arena renderer: gym/club/stadium backgrounds, ring mat, ropes, spotlights, and stage shifts.
 */

import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';

export class ArenaRenderer {
  constructor() {
    this.time = 0;
    this.shiftX = 0;
    this.shiftY = 0;
    this.ropeWave = 0;
    this.cameraFlashes = [];
  }

  reset() {
    this.shiftX = 0;
    this.shiftY = 0;
    this.ropeWave = 0;
    this.cameraFlashes = [];
  }

  update(dt, level) {
    this.time += dt;
    if (level && level.shiftingStage) {
      this.shiftX = Math.sin(this.time * 1.15) * 32;
      this.shiftY = Math.sin(this.time * 2.3) * 6;
      this.ropeWave = Math.sin(this.time * 3.1) * 7;
    } else {
      this.shiftX *= 0.9;
      this.shiftY *= 0.9;
      this.ropeWave *= 0.9;
    }
  }

  getFighterStageOffset() {
    return { dx: this.shiftX * 0.65, dy: this.shiftY * 0.6 };
  }

  renderBackground(ctx, level) {
    const pal = level.palette;
    const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    sky.addColorStop(0, pal.skyTop);
    sky.addColorStop(1, pal.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    if (level.theme === 'gym') {
      this.drawGymBackdrop(ctx);
    } else if (level.theme === 'warehouse') {
      this.drawWarehouseBackdrop(ctx);
    } else if (level.theme === 'club') {
      this.drawClubBackdrop(ctx);
    } else if (level.theme === 'spotlight' || level.theme === 'champion') {
      this.drawStadiumBackdrop(ctx, level);
    }
  }

  drawStadiumBackdrop(ctx, level) {
    ctx.save();
    // Crowd silhouettes across lower stands
    const bob = Math.sin(this.time * 4.5);
    ctx.fillStyle = 'rgba(7, 10, 20, 0.85)';
    for (let x = 20; x < CANVAS_WIDTH; x += 28) {
      const cy = 326 + ((x * 17) % 14) + Math.sin(this.time * 3 + x) * 2.5;
      ctx.beginPath();
      ctx.arc(x, cy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x - 11, cy + 8, 22, 34);
    }

    if (level.theme === 'champion') {
      // Championship banners & golden arena halo
      ctx.fillStyle = 'rgba(255, 209, 71, 0.14)';
      ctx.beginPath();
      ctx.roundRect(CANVAS_WIDTH * 0.5 - 150, 42, 300, 46, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 209, 71, 0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 232, 140, 0.85)';
      ctx.font = '900 14px "Arial Black", "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('G0209 REGIONAL CHAMPIONSHIP', CANVAS_WIDTH * 0.5, 70);
    }

    // Sweeping spotlights
    if (level.spotlights) {
      for (let i = 0; i < 3; i += 1) {
        const originX = 180 + i * 300;
        const sweep = Math.sin(this.time * (1.2 + i * 0.35) + i * 2.1) * 165;
        const beamGrad = ctx.createLinearGradient(originX, 0, originX + sweep, 410);
        beamGrad.addColorStop(0, i === 1 ? 'rgba(255, 209, 71, 0.22)' : 'rgba(42, 232, 255, 0.16)');
        beamGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(originX - 18, 0);
        ctx.lineTo(originX + 18, 0);
        ctx.lineTo(originX + sweep + 115, 420);
        ctx.lineTo(originX + sweep - 115, 420);
        ctx.closePath();
        ctx.fill();
      }

      // Flashing camera/stage lights near upper rig
      const flashPulse = Math.max(0, Math.sin(this.time * 7.5));
      if (flashPulse > 0.72) {
        ctx.fillStyle = `rgba(255, 255, 255, ${(flashPulse - 0.72) * 1.4})`;
        ctx.beginPath();
        ctx.arc(160 + ((Math.floor(this.time * 3) * 197) % 640), 295, 16, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  drawClubBackdrop(ctx) {
    ctx.save();
    // Pulsing rhythm equalizer bars
    const barCount = 24;
    const barWidth = CANVAS_WIDTH / barCount;
    for (let i = 0; i < barCount; i += 1) {
      const wave = Math.abs(Math.sin(this.time * 4.2 + i * 0.55));
      const h = 45 + wave * 145;
      const grad = ctx.createLinearGradient(0, 345 - h, 0, 345);
      grad.addColorStop(0, 'rgba(232, 121, 249, 0.35)');
      grad.addColorStop(1, 'rgba(139, 92, 246, 0.06)');
      ctx.fillStyle = grad;
      ctx.fillRect(i * barWidth + 4, 345 - h, barWidth - 8, h);
    }

    // Twin neon speaker towers
    [72, CANVAS_WIDTH - 124].forEach((sx) => {
      ctx.fillStyle = 'rgba(18, 12, 34, 0.88)';
      ctx.beginPath();
      ctx.roundRect(sx, 145, 52, 165, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(232, 121, 249, 0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();

      const pulseR = 14 + Math.sin(this.time * 8) * 2.2;
      ctx.strokeStyle = '#c084fc';
      ctx.beginPath();
      ctx.arc(sx + 26, 195, pulseR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx + 26, 260, pulseR * 1.15, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
  }

  drawWarehouseBackdrop(ctx) {
    ctx.save();
    // Steel roof trusses & parallax girders
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 3;
    for (let x = -40; x < CANVAS_WIDTH + 60; x += 120) {
      const gx = x + this.shiftX * 0.25;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx + 60, 120);
      ctx.lineTo(gx + 120, 0);
      ctx.stroke();
    }

    // Moving hydraulic light panels
    for (let i = 0; i < 4; i += 1) {
      const px = 110 + i * 220 + Math.sin(this.time * 1.15 + i) * 18;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.1)';
      ctx.beginPath();
      ctx.roundRect(px, 95, 92, 170, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Hydraulic deck indicator arrows
    ctx.fillStyle = 'rgba(250, 204, 21, 0.45)';
    ctx.font = '800 11px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('<< HYDRAULIC DECK SHIFTING >>', CANVAS_WIDTH * 0.5 + this.shiftX * 0.4, 336 + this.shiftY);
    ctx.restore();
  }

  drawGymBackdrop(ctx) {
    // Warm sunlit gym windows and hanging heavy bags
    ctx.save();
    for (let i = 0; i < 3; i += 1) {
      const wx = 120 + i * 310;
      ctx.fillStyle = 'rgba(255, 224, 150, 0.12)';
      ctx.fillRect(wx, 48, 120, 150);
      ctx.strokeStyle = 'rgba(255, 210, 130, 0.22)';
      ctx.lineWidth = 3;
      ctx.strokeRect(wx, 48, 120, 150);

      // Sunbeam
      const beam = ctx.createLinearGradient(wx, 48, wx + 90, 340);
      beam.addColorStop(0, 'rgba(255, 220, 130, 0.14)');
      beam.addColorStop(1, 'rgba(255, 220, 130, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(wx, 48);
      ctx.lineTo(wx + 120, 48);
      ctx.lineTo(wx + 210, 350);
      ctx.lineTo(wx + 30, 350);
      ctx.closePath();
      ctx.fill();
    }

    // Swaying heavy punching bag on left & speed bag on right
    const bagSway = Math.sin(this.time * 1.4) * 5;
    ctx.strokeStyle = '#333b52';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(155, 0);
    ctx.lineTo(155 + bagSway, 115);
    ctx.stroke();
    ctx.fillStyle = '#a83c2b';
    ctx.beginPath();
    ctx.roundRect(137 + bagSway, 115, 36, 98, 12);
    ctx.fill();

    // Wall clock / training chalkboard
    ctx.fillStyle = 'rgba(18, 25, 42, 0.85)';
    ctx.beginPath();
    ctx.roundRect(700, 108, 165, 86, 8);
    ctx.fill();
    ctx.strokeStyle = '#b4834e';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.font = '700 12px "Segoe UI", sans-serif';
    ctx.fillText('G0209 CLINIC', 720, 136);
    ctx.fillStyle = 'rgba(255, 209, 71, 0.7)';
    ctx.fillText('BLOCK -> COUNTER!', 720, 158);
    ctx.restore();
  }

  renderRing(ctx, level) {
    const pal = level.palette;
    const matY = 384 + this.shiftY;
    const leftX = 72 + this.shiftX * 0.45;
    const rightX = CANVAS_WIDTH - 72 + this.shiftX * 0.45;

    // Ring apron
    ctx.fillStyle = '#141a2b';
    ctx.fillRect(0, matY + 56, CANVAS_WIDTH, CANVAS_HEIGHT - (matY + 56));

    // Perspective mat surface
    const matGrad = ctx.createLinearGradient(0, matY - 40, 0, matY + 64);
    matGrad.addColorStop(0, '#1e273d');
    matGrad.addColorStop(1, pal.mat);
    ctx.fillStyle = matGrad;
    ctx.beginPath();
    ctx.moveTo(leftX + 36, matY - 38);
    ctx.lineTo(rightX - 36, matY - 38);
    ctx.lineTo(rightX + 30, matY + 64);
    ctx.lineTo(leftX - 30, matY + 64);
    ctx.closePath();
    ctx.fill();

    // Center emblem on mat
    ctx.save();
    ctx.strokeStyle = level.shiftingStage ? 'rgba(56, 189, 248, 0.28)' : 'rgba(255, 255, 255, 0.09)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(CANVAS_WIDTH * 0.5 + this.shiftX * 0.45, matY + 14, 120, 26, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (level.shiftingStage) {
      // Shifting floor seam rails
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.38)';
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(leftX + 10, matY + 26);
      ctx.lineTo(rightX - 10, matY + 26);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();

    // Corner posts
    this.drawCornerPost(ctx, leftX + 22, matY - 125, '#2ae8ff');
    this.drawCornerPost(ctx, rightX - 22, matY - 125, '#ff4f6d');

    // Ring ropes
    for (let r = 0; r < 3; r += 1) {
      const ry = matY - 110 + r * 36;
      const wave = (r % 2 === 0 ? 1 : -1) * this.ropeWave;
      ctx.strokeStyle = pal.ropes;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(leftX + 24, ry);
      ctx.quadraticCurveTo(CANVAS_WIDTH * 0.5 + this.shiftX * 0.5, ry + wave, rightX - 24, ry);
      ctx.stroke();
    }
  }

  drawCornerPost(ctx, x, topY, color) {
    ctx.fillStyle = '#1b2236';
    ctx.fillRect(x - 6, topY, 12, 132);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x - 12, topY + 12, 24, 82, 8);
    ctx.fill();
  }
}
