/**
 * Original procedural canvas boxer entity with smooth tweened animation states.
 */

import { FIGHTER_DEFAULTS } from './config.js';
import { createBox } from './collision.js';

export const FIGHTER_STATES = {
  IDLE: 'idle',
  WINDUP: 'windup',
  PUNCH: 'punch',
  FEINT: 'feint',
  BLOCK: 'block',
  DODGE: 'dodge',
  COUNTER: 'counter',
  HIT: 'hit',
  KO: 'ko',
  VICTORY: 'victory'
};

export class Boxer {
  constructor(options) {
    this.isPlayer = Boolean(options.isPlayer);
    this.name = options.name || (this.isPlayer ? 'KAI "PULSE" RENO' : 'CHALLENGER');
    this.baseX = options.x || 300;
    this.baseY = options.y || 395;
    this.x = this.baseX;
    this.y = this.baseY;
    this.facing = this.isPlayer ? 1 : -1;
    this.scale = options.scale || 1;

    this.maxHp = options.maxHp || FIGHTER_DEFAULTS.playerMaxHp;
    this.hp = this.maxHp;
    this.maxStamina = FIGHTER_DEFAULTS.playerMaxStamina;
    this.stamina = this.maxStamina;

    this.state = FIGHTER_STATES.IDLE;
    this.stateTimer = 0;
    this.stateDuration = 0;
    this.blockLane = 'high';
    this.attackLane = 'standard';
    this.idlePhase = this.isPlayer ? 0 : Math.PI * 0.65;
    this.flashTimer = 0;
    this.stageShiftX = 0;
    this.stageShiftY = 0;

    this.palette = {
      skin: options.skin || '#d7936e',
      skinShade: options.skinShade || '#b46f4e',
      hair: options.hair || '#1a2138',
      trunks: options.trunks || '#1a68ff',
      trunksTrim: options.trunksTrim || '#ffd147',
      glove: options.glove || '#2ae8ff',
      gloveCuff: options.gloveCuff || '#0d2247',
      boots: options.boots || '#16254a',
      headgear: options.headgear || null
    };

    this.hurtbox = createBox(0, 0, 0, 0, true);
    this.guardbox = createBox(0, 0, 0, 0, false);
    this.hitbox = createBox(0, 0, 0, 0, false);
  }

  reset(hp = this.maxHp) {
    this.maxHp = hp;
    this.hp = hp;
    this.stamina = this.maxStamina;
    this.state = FIGHTER_STATES.IDLE;
    this.stateTimer = 0;
    this.stateDuration = 0;
    this.flashTimer = 0;
    this.stageShiftX = 0;
    this.stageShiftY = 0;
    this.x = this.baseX;
    this.y = this.baseY;
  }

  setState(newState, duration = 0, meta = {}) {
    this.state = newState;
    this.stateTimer = 0;
    this.stateDuration = duration;
    if (meta.blockLane) this.blockLane = meta.blockLane;
    if (meta.attackLane) this.attackLane = meta.attackLane;
  }

  setStageShift(dx, dy) {
    this.stageShiftX = dx;
    this.stageShiftY = dy;
  }

  getStateProgress() {
    if (this.stateDuration <= 0) return 0;
    return Math.min(1, Math.max(0, this.stateTimer / this.stateDuration));
  }

  update(dt) {
    this.idlePhase += dt * 4.4;
    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - dt);
    }

    this.stateTimer += dt;
    if (
      this.state !== FIGHTER_STATES.IDLE &&
      this.state !== FIGHTER_STATES.KO &&
      this.state !== FIGHTER_STATES.VICTORY &&
      this.stateDuration > 0 &&
      this.stateTimer >= this.stateDuration
    ) {
      this.setState(FIGHTER_STATES.IDLE, 0);
    }

    const bob = Math.sin(this.idlePhase) * 4;
    const sway = Math.cos(this.idlePhase * 0.5) * 4 * this.facing;
    let offsetX = sway;
    let offsetY = bob;

    const p = this.getStateProgress();
    if (this.state === FIGHTER_STATES.DODGE) {
      const arc = Math.sin(p * Math.PI);
      offsetX -= 46 * arc * this.facing;
      offsetY += 18 * arc;
    } else if (this.state === FIGHTER_STATES.COUNTER || this.state === FIGHTER_STATES.PUNCH) {
      const lunge = Math.sin(Math.min(1, p * 1.4) * Math.PI);
      offsetX += 38 * lunge * this.facing;
    } else if (this.state === FIGHTER_STATES.HIT) {
      const recoil = 1 - p;
      offsetX -= 28 * recoil * this.facing;
      offsetY -= 6 * recoil;
    } else if (this.state === FIGHTER_STATES.KO) {
      const fall = Math.min(1, this.stateTimer / 0.55);
      offsetX -= 68 * fall * this.facing;
      offsetY += 72 * fall;
    }

    this.x = this.baseX + this.stageShiftX + offsetX;
    this.y = this.baseY + this.stageShiftY + offsetY;
    this.updateCollisionBoxes();
  }

  updateCollisionBoxes() {
    const s = this.scale;
    const isAlive = this.state !== FIGHTER_STATES.KO;
    const isDodging = this.state === FIGHTER_STATES.DODGE;

    // Body hurtbox
    const bodyW = 68 * s;
    const bodyH = 164 * s;
    this.hurtbox.x = this.x - bodyW * 0.5;
    this.hurtbox.y = this.y - bodyH - 12 * s;
    this.hurtbox.w = bodyW;
    this.hurtbox.h = bodyH;
    this.hurtbox.active = isAlive && !isDodging;

    // Guardbox active when blocking
    if (this.state === FIGHTER_STATES.BLOCK) {
      const guardW = 46 * s;
      const guardH = 72 * s;
      const gx = this.x + this.facing * 26 * s - guardW * 0.5;
      const gy = this.blockLane === 'low' ? this.y - 135 * s : this.y - 185 * s;
      this.guardbox.x = gx;
      this.guardbox.y = gy;
      this.guardbox.w = guardW;
      this.guardbox.h = guardH;
      this.guardbox.active = true;
    } else {
      this.guardbox.active = false;
    }

    // Hitbox active during punch or counter active frames
    const p = this.getStateProgress();
    const isAttacking =
      (this.state === FIGHTER_STATES.PUNCH || this.state === FIGHTER_STATES.COUNTER) &&
      p >= 0.12 &&
      p <= 0.65;

    if (isAttacking) {
      const pose = this.getPoseTransforms();
      const gx = this.x + this.facing * pose.frontArm.x * s;
      const gy = this.y + pose.frontArm.y * s;
      const size = 44 * s;
      this.hitbox.x = gx - size * 0.5;
      this.hitbox.y = gy - size * 0.5;
      this.hitbox.w = size;
      this.hitbox.h = size;
      this.hitbox.active = true;
    } else {
      this.hitbox.active = false;
    }
  }

  getPoseTransforms() {
    const bob = Math.sin(this.idlePhase);
    const p = this.getStateProgress();
    const pose = {
      torsoLean: 0.08 + bob * 0.02,
      headTilt: 0.03,
      frontArm: { x: 40, y: -128 + bob * 3, angle: -0.35, scale: 1.04 },
      backArm: { x: 22, y: -136 - bob * 3, angle: -0.55, scale: 0.96 },
      gloveGlow: 0,
      gloveGlowColor: '#ffd147'
    };

    if (this.state === FIGHTER_STATES.WINDUP) {
      const pull = Math.sin(Math.min(1, p * 1.1) * Math.PI * 0.5);
      const isLow = this.attackLane === 'low';
      const isFeint = this.attackLane === 'feint';
      pose.torsoLean = -0.18 * pull;
      pose.headTilt = -0.08 * pull;
      pose.frontArm = {
        x: 16 - 32 * pull,
        y: isLow ? -92 + 12 * pull : -134 - 10 * pull,
        angle: isLow ? 0.35 : -0.8,
        scale: 1.08 + 0.14 * pull
      };
      pose.backArm = { x: 26, y: -134, angle: -0.45, scale: 0.96 };
      pose.gloveGlow = 0.35 + 0.65 * Math.abs(Math.sin(p * Math.PI * 3));
      pose.gloveGlowColor = isFeint ? '#c26dff' : isLow ? '#ff6b4a' : this.attackLane === 'high' ? '#2ae8ff' : '#ffd147';
    } else if (this.state === FIGHTER_STATES.PUNCH) {
      const snap = p < 0.35 ? p / 0.35 : 1 - (p - 0.35) / 0.65;
      const isLow = this.attackLane === 'low';
      pose.torsoLean = 0.28 * snap;
      pose.headTilt = 0.1 * snap;
      pose.frontArm = {
        x: 40 + 96 * snap,
        y: isLow ? -98 : -146,
        angle: isLow ? 0.1 : -0.08,
        scale: 1.08 + 0.18 * snap
      };
      pose.backArm = { x: 10, y: -130, angle: -0.6, scale: 0.95 };
      pose.gloveGlow = 0.85 * snap;
      pose.gloveGlowColor = isLow ? '#ff6b4a' : this.attackLane === 'high' ? '#2ae8ff' : '#ffd147';
    } else if (this.state === FIGHTER_STATES.FEINT) {
      const twitch = Math.sin(p * Math.PI);
      pose.torsoLean = 0.14 * twitch;
      pose.frontArm = { x: 40 + 28 * twitch, y: -136, angle: -0.2, scale: 1.02 };
      pose.gloveGlow = 0.55 * (1 - p);
      pose.gloveGlowColor = '#c26dff';
    } else if (this.state === FIGHTER_STATES.BLOCK) {
      const isLow = this.blockLane === 'low';
      pose.torsoLean = isLow ? 0.18 : 0.04;
      pose.headTilt = 0.14;
      pose.frontArm = {
        x: 34,
        y: isLow ? -102 : -154,
        angle: isLow ? 0.35 : -1.1,
        scale: 1.14
      };
      pose.backArm = {
        x: 24,
        y: isLow ? -108 : -150,
        angle: isLow ? 0.2 : -1.0,
        scale: 1.08
      };
      pose.gloveGlow = 0.45;
      pose.gloveGlowColor = isLow ? '#ff6b4a' : '#2ae8ff';
    } else if (this.state === FIGHTER_STATES.DODGE) {
      const slip = Math.sin(p * Math.PI);
      pose.torsoLean = -0.26 * slip;
      pose.headTilt = 0.18 * slip;
      pose.frontArm = { x: 26, y: -116, angle: -0.7, scale: 1.0 };
      pose.backArm = { x: 12, y: -120, angle: -0.8, scale: 0.95 };
    } else if (this.state === FIGHTER_STATES.COUNTER) {
      const strike = p < 0.3 ? p / 0.3 : 1 - (p - 0.3) / 0.7;
      pose.torsoLean = 0.32 * strike;
      pose.headTilt = 0.06;
      pose.frontArm = {
        x: 42 + 108 * strike,
        y: -148 - 14 * strike,
        angle: -0.28,
        scale: 1.2 + 0.16 * strike
      };
      pose.backArm = { x: 14, y: -128, angle: -0.5, scale: 0.95 };
      pose.gloveGlow = 0.95 * strike;
      pose.gloveGlowColor = '#ffd147';
    } else if (this.state === FIGHTER_STATES.HIT) {
      const recoil = 1 - p;
      pose.torsoLean = -0.3 * recoil;
      pose.headTilt = -0.35 * recoil;
      pose.frontArm = { x: 12, y: -110, angle: 0.4, scale: 0.98 };
      pose.backArm = { x: -4, y: -118, angle: 0.5, scale: 0.94 };
    } else if (this.state === FIGHTER_STATES.KO) {
      pose.torsoLean = -0.45;
      pose.headTilt = -0.4;
      pose.frontArm = { x: 8, y: -90, angle: 0.8, scale: 0.95 };
      pose.backArm = { x: -12, y: -95, angle: 0.9, scale: 0.95 };
    } else if (this.state === FIGHTER_STATES.VICTORY) {
      const pump = Math.sin(this.idlePhase * 1.3) * 8;
      pose.torsoLean = -0.05;
      pose.frontArm = { x: 28, y: -195 + pump, angle: -1.35, scale: 1.12 };
      pose.backArm = { x: -18, y: -188 - pump, angle: -1.65, scale: 1.05 };
      pose.gloveGlow = 0.45;
      pose.gloveGlowColor = '#ffd147';
    }

    return pose;
  }

  render(ctx) {
    const pose = this.getPoseTransforms();
    ctx.save();
    ctx.translate(this.x, this.y);

    // Ground shadow anchored near feet
    ctx.fillStyle = 'rgba(4, 7, 15, 0.44)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 52 * this.scale, 13 * this.scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(this.facing * this.scale, this.scale);
    if (this.state === FIGHTER_STATES.KO) {
      const fall = Math.min(1, this.stateTimer / 0.55);
      ctx.rotate(-1.35 * fall);
    }

    if (this.flashTimer > 0) {
      ctx.filter = 'brightness(1.7)';
    }

    // Back leg
    this.drawLeg(ctx, -20, -56, -28, 4, false);
    // Front leg
    this.drawLeg(ctx, 14, -56, 22, 8, true);

    // Back arm behind torso
    this.drawArmAndGlove(ctx, -10, -142, pose.backArm, false, pose);

    // Torso & trunks
    ctx.save();
    ctx.translate(0, -64);
    ctx.rotate(pose.torsoLean);
    this.drawTrunks(ctx);
    this.drawTorso(ctx);
    this.drawHead(ctx, pose.headTilt);
    ctx.restore();

    // Lead arm in front
    this.drawArmAndGlove(ctx, 18, -138, pose.frontArm, true, pose);

    // Defensive guard shield arc when blocking
    if (this.state === FIGHTER_STATES.BLOCK) {
      ctx.save();
      const shieldY = this.blockLane === 'low' ? -102 : -150;
      ctx.strokeStyle = this.blockLane === 'low' ? 'rgba(255, 107, 74, 0.72)' : 'rgba(42, 232, 255, 0.75)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(42, shieldY, 30, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.stroke();
      ctx.restore();
    }

    // Strike speed lines on punch or counter
    if (this.state === FIGHTER_STATES.PUNCH || this.state === FIGHTER_STATES.COUNTER) {
      const p = this.getStateProgress();
      if (p > 0.08 && p < 0.55) {
        ctx.save();
        ctx.strokeStyle = this.state === FIGHTER_STATES.COUNTER ? 'rgba(255, 209, 71, 0.55)' : 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        for (let i = -1; i <= 1; i += 1) {
          ctx.beginPath();
          ctx.moveTo(pose.frontArm.x - 58, pose.frontArm.y + i * 10);
          ctx.lineTo(pose.frontArm.x - 16, pose.frontArm.y + i * 10);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    ctx.restore();
  }

  drawLeg(ctx, hipX, hipY, footX, footY, isFront) {
    ctx.save();
    ctx.strokeStyle = isFront ? this.palette.skin : this.palette.skinShade;
    ctx.lineWidth = 17;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.quadraticCurveTo((hipX + footX) * 0.5 + 8, (hipY + footY) * 0.5, footX, footY - 10);
    ctx.stroke();

    // Boxing boot
    ctx.fillStyle = this.palette.boots;
    ctx.beginPath();
    ctx.roundRect(footX - 10, footY - 18, 28, 18, 6);
    ctx.fill();
    ctx.fillStyle = this.palette.trunksTrim;
    ctx.fillRect(footX - 9, footY - 17, 26, 4);
    ctx.restore();
  }

  drawTrunks(ctx) {
    ctx.fillStyle = this.palette.trunks;
    ctx.beginPath();
    ctx.roundRect(-27, -14, 54, 40, 8);
    ctx.fill();

    // Waistband trim
    ctx.fillStyle = this.palette.trunksTrim;
    ctx.beginPath();
    ctx.roundRect(-28, -16, 56, 12, 4);
    ctx.fill();

    // Side stripe
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(14, -4, 7, 26);
  }

  drawTorso(ctx) {
    const grad = ctx.createLinearGradient(-28, -94, 30, -10);
    grad.addColorStop(0, this.palette.skin);
    grad.addColorStop(1, this.palette.skinShade);
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(-24, -14);
    ctx.lineTo(-32, -84);
    ctx.quadraticCurveTo(0, -98, 32, -84);
    ctx.lineTo(24, -14);
    ctx.closePath();
    ctx.fill();

    // Chest contour
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.16)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-10, -64);
    ctx.quadraticCurveTo(8, -58, 22, -65);
    ctx.stroke();
  }

  drawHead(ctx, headTilt) {
    ctx.save();
    ctx.translate(4, -112);
    ctx.rotate(headTilt);

    // Neck
    ctx.fillStyle = this.palette.skinShade;
    ctx.fillRect(-9, 10, 18, 16);

    // Head shape
    ctx.fillStyle = this.palette.skin;
    ctx.beginPath();
    ctx.roundRect(-19, -24, 38, 42, 16);
    ctx.fill();

    // Hair or headgear
    ctx.fillStyle = this.palette.hair;
    ctx.beginPath();
    ctx.arc(-2, -16, 20, Math.PI, Math.PI * 2);
    ctx.lineTo(18, -8);
    ctx.lineTo(-20, -6);
    ctx.closePath();
    ctx.fill();

    if (this.palette.headgear) {
      ctx.fillStyle = this.palette.headgear;
      ctx.beginPath();
      ctx.roundRect(-22, -26, 44, 15, 7);
      ctx.fill();
    }

    // Determined brow & eyes
    ctx.fillStyle = '#111624';
    ctx.fillRect(3, -7, 9, 4);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(8, -1, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111624';
    ctx.beginPath();
    ctx.arc(9.2, -1, 1.7, 0, Math.PI * 2);
    ctx.fill();

    // Mouthguard / expression
    ctx.strokeStyle = '#1d1215';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    if (this.state === FIGHTER_STATES.HIT || this.state === FIGHTER_STATES.KO) {
      ctx.arc(7, 10, 4, 0, Math.PI * 2);
    } else {
      ctx.moveTo(2, 9);
      ctx.lineTo(13, 8);
    }
    ctx.stroke();

    ctx.restore();
  }

  drawArmAndGlove(ctx, shoulderX, shoulderY, armPose, isFront, pose) {
    ctx.save();
    // Forearm + upper arm bent toward glove
    const elbowX = (shoulderX + armPose.x) * 0.5 - 10;
    const elbowY = (shoulderY + armPose.y) * 0.5 + 18;

    ctx.strokeStyle = isFront ? this.palette.skin : this.palette.skinShade;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(armPose.x, armPose.y);
    ctx.stroke();

    // Glove
    ctx.translate(armPose.x, armPose.y);
    ctx.rotate(armPose.angle);
    ctx.scale(armPose.scale, armPose.scale);

    if (pose.gloveGlow > 0.05) {
      ctx.save();
      ctx.globalAlpha = pose.gloveGlow;
      ctx.shadowColor = pose.gloveGlowColor;
      ctx.shadowBlur = 24;
      ctx.fillStyle = pose.gloveGlowColor;
      ctx.beginPath();
      ctx.arc(4, 0, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Wrist cuff
    ctx.fillStyle = this.palette.gloveCuff;
    ctx.beginPath();
    ctx.roundRect(-16, -9, 13, 18, 4);
    ctx.fill();

    // Padded glove body
    ctx.fillStyle = this.palette.glove;
    ctx.beginPath();
    ctx.roundRect(-6, -15, 28, 30, 12);
    ctx.fill();

    // Specular shine
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.ellipse(9, -6, 7, 4, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Outline
    ctx.strokeStyle = 'rgba(7, 10, 20, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-6, -15, 28, 30, 12);
    ctx.stroke();

    ctx.restore();
  }
}
