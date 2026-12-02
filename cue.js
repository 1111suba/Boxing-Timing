/**
 * Visual timing cue system: shrinking telegraph circles, target halos, and counter windows.
 */

import { CUE_TYPES, CUE_VISUALS, GRADES } from './config.js';

export class CueSystem {
  constructor() {
    this.activeCue = null;
    this.counterWindow = null;
  }

  clear() {
    this.activeCue = null;
    this.counterWindow = null;
  }

  spawnAttackCue({
    x,
    y,
    type = CUE_TYPES.STANDARD,
    telegraphDuration = 0.95,
    perfectWindow = 0.16,
    goodWindow = 0.28,
    lateWindow = 0.36,
    damage = 14,
    isComboFollowUp = false
  }) {
    this.activeCue = {
      x,
      y,
      type,
      telegraphDuration,
      elapsed: 0,
      perfectWindow,
      goodWindow,
      lateWindow,
      damage,
      isComboFollowUp,
      resolved: false,
      resolvedGrade: null,
      strikeTriggered: false
    };
  }

  openCounterWindow(x, y, duration = 0.65, gradeObj) {
    this.counterWindow = {
      x,
      y,
      duration,
      elapsed: 0,
      gradeObj,
      consumed: false
    };
  }

  update(dt) {
    if (this.activeCue) {
      this.activeCue.elapsed += dt;
    }
    if (this.counterWindow) {
      this.counterWindow.elapsed += dt;
      if (this.counterWindow.elapsed >= this.counterWindow.duration) {
        this.counterWindow = null;
      }
    }
  }

  updatePosition(x, y) {
    if (this.activeCue) {
      this.activeCue.x = x;
      this.activeCue.y = y;
    }
  }

  getTimeRemaining() {
    if (!this.activeCue) return 999;
    return this.activeCue.telegraphDuration - this.activeCue.elapsed;
  }

  evaluateBlockAttempt(blockLane, requireExactLane = false) {
    const cue = this.activeCue;
    if (!cue || cue.resolved) {
      return { hasCue: false, matched: false, grade: null, reason: 'no_cue' };
    }

    if (cue.type === CUE_TYPES.FEINT) {
      cue.resolved = true;
      cue.resolvedGrade = GRADES.MISS;
      return {
        hasCue: true,
        matched: false,
        feintBaited: true,
        grade: GRADES.MISS,
        reason: 'feint_baited'
      };
    }

    if (requireExactLane && (cue.type === CUE_TYPES.HIGH || cue.type === CUE_TYPES.LOW)) {
      if (cue.type !== blockLane) {
        cue.resolved = true;
        cue.resolvedGrade = GRADES.MISS;
        return {
          hasCue: true,
          matched: false,
          wrongLane: true,
          grade: GRADES.MISS,
          reason: 'wrong_lane'
        };
      }
    }

    const remaining = cue.telegraphDuration - cue.elapsed;
    let grade = GRADES.MISS;
    let matched = false;

    if (remaining <= cue.perfectWindow && remaining >= -0.07) {
      grade = GRADES.PERFECT;
      matched = true;
    } else if (remaining <= cue.goodWindow && remaining >= -0.1) {
      grade = GRADES.GOOD;
      matched = true;
    } else if (remaining <= cue.lateWindow && remaining >= -0.16) {
      grade = GRADES.LATE;
      matched = true;
    }

    cue.resolved = true;
    cue.resolvedGrade = grade;

    return {
      hasCue: true,
      matched,
      grade,
      reason: matched ? 'blocked' : 'too_early'
    };
  }

  consumeCounterWindow() {
    if (!this.counterWindow || this.counterWindow.consumed) return null;
    this.counterWindow.consumed = true;
    const cw = this.counterWindow;
    this.counterWindow = null;
    return cw;
  }

  render(ctx) {
    if (this.activeCue && !this.activeCue.resolved) {
      this.renderAttackCue(ctx, this.activeCue);
    }
    if (this.counterWindow && !this.counterWindow.consumed) {
      this.renderCounterWindow(ctx, this.counterWindow);
    }
  }

  renderAttackCue(ctx, cue) {
    const visual = CUE_VISUALS[cue.type] || CUE_VISUALS.standard;
    const progress = Math.min(1.15, cue.elapsed / cue.telegraphDuration);
    const remaining = Math.max(0, cue.telegraphDuration - cue.elapsed);
    const targetRadius = 36;
    const startRadius = 112;
    const shrinkRadius = Math.max(targetRadius * 0.72, startRadius - (startRadius - targetRadius) * progress);

    const inSweetSpot = remaining <= cue.goodWindow;
    const inPerfect = remaining <= cue.perfectWindow;

    ctx.save();
    ctx.translate(cue.x, cue.y);

    // Ambient pulse glow
    const pulse = 1 + Math.sin(cue.elapsed * 18) * 0.08;
    ctx.globalAlpha = inSweetSpot ? 0.36 : 0.18;
    ctx.fillStyle = visual.color;
    ctx.beginPath();
    ctx.arc(0, 0, targetRadius * 1.35 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Target ring (shape differs for standard, high, low, feint)
    ctx.globalAlpha = inSweetSpot ? 1 : 0.78;
    ctx.strokeStyle = inPerfect ? '#ffffff' : visual.ringColor;
    ctx.lineWidth = inPerfect ? 5 : 3;

    if (visual.shape === 'dashed') {
      ctx.save();
      ctx.setLineDash([8, 6]);
      ctx.rotate(cue.elapsed * 3.2);
      ctx.beginPath();
      ctx.arc(0, 0, targetRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (visual.shape === 'diamond') {
      ctx.beginPath();
      ctx.moveTo(0, -targetRadius * 1.15);
      ctx.lineTo(targetRadius * 1.08, 0);
      ctx.lineTo(0, targetRadius * 1.15);
      ctx.lineTo(-targetRadius * 1.08, 0);
      ctx.closePath();
      ctx.stroke();
    } else if (visual.shape === 'chevron') {
      ctx.beginPath();
      for (let i = 0; i < 6; i += 1) {
        const a = (Math.PI / 3) * i + Math.PI / 6;
        const px = Math.cos(a) * targetRadius * 1.06;
        const py = Math.sin(a) * targetRadius * 1.06;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, targetRadius, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Center directional glyph for instant shape recognition
    this.drawCueGlyph(ctx, cue.type, visual.ringColor, inSweetSpot);

    // Shrinking approach circle
    ctx.globalAlpha = 0.92;
    ctx.strokeStyle = visual.color;
    ctx.lineWidth = inSweetSpot ? 5 : 3.5;
    if (visual.shape === 'dashed') {
      ctx.setLineDash([10, 8]);
    }
    ctx.beginPath();
    ctx.arc(0, 0, shrinkRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Label pill above cue
    ctx.globalAlpha = 0.95;
    ctx.font = '800 13px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(8, 12, 22, 0.85)';
    const labelW = 116;
    ctx.beginPath();
    ctx.roundRect(-labelW * 0.5, -targetRadius - 32, labelW, 22, 11);
    ctx.fill();
    ctx.strokeStyle = visual.color;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = visual.ringColor;
    ctx.fillText(visual.label, 0, -targetRadius - 16);

    ctx.restore();
  }

  drawCueGlyph(ctx, type, color, active) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = active ? 1 : 0.72;

    if (type === CUE_TYPES.HIGH) {
      // Upward chevron
      ctx.beginPath();
      ctx.moveTo(-12, 6);
      ctx.lineTo(0, -8);
      ctx.lineTo(12, 6);
      ctx.stroke();
    } else if (type === CUE_TYPES.LOW) {
      // Downward chevron
      ctx.beginPath();
      ctx.moveTo(-12, -6);
      ctx.lineTo(0, 8);
      ctx.lineTo(12, -6);
      ctx.stroke();
    } else if (type === CUE_TYPES.FEINT) {
      // Crossed hold symbol
      ctx.beginPath();
      ctx.moveTo(-9, -9);
      ctx.lineTo(9, 9);
      ctx.moveTo(9, -9);
      ctx.lineTo(-9, 9);
      ctx.stroke();
    } else {
      // Shield dot
      ctx.beginPath();
      ctx.arc(0, 0, active ? 7 : 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  renderCounterWindow(ctx, cw) {
    const progress = Math.min(1, cw.elapsed / cw.duration);
    const remainingFrac = 1 - progress;
    ctx.save();
    ctx.translate(cw.x, cw.y);

    // Golden counter arc
    ctx.strokeStyle = 'rgba(255, 209, 71, 0.3)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ffd147';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, 44, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * remainingFrac);
    ctx.stroke();

    ctx.font = '900 14px "Arial Black", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#090b12';
    ctx.beginPath();
    ctx.roundRect(-64, -66, 128, 24, 12);
    ctx.fill();
    ctx.strokeStyle = '#ffd147';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#ffd147';
    ctx.fillText('COUNTER! [SPACE]', 0, -49);
    ctx.restore();
  }
}
