/**
 * Combat timing coordinator: handles block evaluation, counter windows, combo & stamina,
 * and hitbox/hurtbox collision resolution.
 */

import { COMBO_TIERS, CUE_TYPES, FIGHTER_DEFAULTS, GRADES } from './config.js';
import { FIGHTER_STATES } from './fighter.js';
import { checkAttackCollision } from './collision.js';

export class CombatSystem {
  constructor(cues, effects) {
    this.cues = cues;
    this.effects = effects;
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.perfectCount = 0;
    this.goodCount = 0;
    this.missCount = 0;
    this.lastGrade = null;
    this.lastGradeTimer = 0;
    this.hitStopTimer = 0;
    this.useStamina = false;
    this.requireExactLane = false;
  }

  reset(levelConfig) {
    this.cues.clear();
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.perfectCount = 0;
    this.goodCount = 0;
    this.missCount = 0;
    this.lastGrade = null;
    this.lastGradeTimer = 0;
    this.hitStopTimer = 0;
    this.useStamina = Boolean(levelConfig && levelConfig.useStamina);
    this.requireExactLane = Boolean(levelConfig && levelConfig.requireExactLane);
  }

  getComboMultiplier() {
    let mult = 1.0;
    for (const tier of COMBO_TIERS) {
      if (this.combo >= tier.minCombo) {
        mult = tier.mult;
      }
    }
    return mult;
  }

  handlePlayerBlock(player, opponent, lane, audio) {
    if (player.state === FIGHTER_STATES.HIT || player.state === FIGHTER_STATES.KO) return;

    player.setState(FIGHTER_STATES.BLOCK, FIGHTER_DEFAULTS.blockDuration, { blockLane: lane });
    const result = this.cues.evaluateBlockAttempt(lane, this.requireExactLane);

    if (!result.hasCue) {
      if (this.useStamina) {
        this.adjustStamina(player, -10);
      }
      return;
    }

    if (result.matched) {
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      if (result.grade.id === 'PERFECT') this.perfectCount += 1;
      else if (result.grade.id === 'GOOD') this.goodCount += 1;

      if (this.useStamina) {
        this.adjustStamina(player, result.grade.staminaGain);
      }

      const points = Math.round(result.grade.score * this.getComboMultiplier());
      this.score += points;
      this.setGradeFeedback(result.grade, player.x + 40, player.y - 190, `+${points}`);

      const counterDuration = result.grade.id === 'PERFECT' ? 0.78 : 0.62;
      this.cues.openCounterWindow(opponent.x - 10, opponent.y - 140, counterDuration, result.grade);
      this.effects.spawnImpactBurst(player.x + 42, player.y - 135, result.grade.color, 10, 200);
      if (audio) audio.playBlock(result.grade.id === 'PERFECT');
    } else {
      if (this.useStamina) {
        this.adjustStamina(player, -FIGHTER_DEFAULTS.staminaBlockMissCost);
      }
      if (result.feintBaited) {
        player.setState(FIGHTER_STATES.HIT, 0.24);
        this.effects.triggerShake(4, 0.12);
      } else if (result.wrongLane) {
        this.effects.triggerShake(4, 0.1);
      }
      this.registerMiss(
        player,
        result.feintBaited
          ? 'FEINT BAITED!'
          : result.wrongLane
            ? 'WRONG GUARD!'
            : 'TOO EARLY!'
      );
      if (audio) audio.playMiss();
    }
  }

  handlePlayerCounter(player, opponent, audio) {
    if (player.state === FIGHTER_STATES.HIT || player.state === FIGHTER_STATES.KO) return;

    const cw = this.cues.consumeCounterWindow();
    if (!cw) {
      player.setState(FIGHTER_STATES.COUNTER, FIGHTER_DEFAULTS.counterAnimDuration);
      if (this.useStamina) {
        this.adjustStamina(player, -FIGHTER_DEFAULTS.staminaCounterMissCost);
      }
      if (audio) audio.playSwing();
      return;
    }

    const lowFocusScale = this.useStamina && player.stamina < 15 ? 0.78 : 1.0;
    if (this.useStamina) {
      this.adjustStamina(player, 10);
    }

    player.setState(FIGHTER_STATES.COUNTER, FIGHTER_DEFAULTS.counterAnimDuration);
    const grade = cw.gradeObj || GRADES.GOOD;
    const damage = Math.round(FIGHTER_DEFAULTS.baseCounterDamage * grade.counterMultiplier * lowFocusScale);
    opponent.hp = Math.max(0, opponent.hp - damage);
    opponent.flashTimer = 0.14;
    opponent.setState(
      opponent.hp <= 0 ? FIGHTER_STATES.KO : FIGHTER_STATES.HIT,
      opponent.hp <= 0 ? 1.5 : FIGHTER_DEFAULTS.hitStunDuration
    );

    const bonus = Math.round(220 * grade.counterMultiplier * this.getComboMultiplier());
    this.score += bonus;
    this.combo += 1;
    this.maxCombo = Math.max(this.maxCombo, this.combo);

    this.hitStopTimer = grade.id === 'PERFECT' ? 0.068 : 0.045;
    this.effects.triggerShake(grade.id === 'PERFECT' ? 9 : 6, 0.18);
    this.effects.triggerFlash('#ffd147', 0.18);
    this.effects.spawnImpactBurst(opponent.x - 18, opponent.y - 140, '#ffd147', 18, 300);
    this.effects.spawnFloatingText(opponent.x, opponent.y - 205, `COUNTER! +${bonus}`, '#ffd147', 1.15);

    if (audio) audio.playCounterHit();
  }

  handlePlayerDodge(player, opponent, audio) {
    if (player.state === FIGHTER_STATES.HIT || player.state === FIGHTER_STATES.KO) return;
    player.setState(FIGHTER_STATES.DODGE, FIGHTER_DEFAULTS.dodgeDuration);
    if (audio) audio.playDodge();

    const cue = this.cues.activeCue;
    if (cue && !cue.resolved) {
      const remaining = cue.telegraphDuration - cue.elapsed;
      if (cue.type === CUE_TYPES.FEINT || (remaining <= cue.goodWindow && remaining >= -0.1)) {
        cue.resolved = true;
        cue.resolvedGrade = GRADES.DODGE;
        this.combo += 1;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        const pts = Math.round(GRADES.DODGE.score * this.getComboMultiplier());
        this.score += pts;
        this.setGradeFeedback(GRADES.DODGE, player.x, player.y - 185, `+${pts}`);
        this.cues.openCounterWindow(opponent.x - 10, opponent.y - 140, 0.56, GRADES.GOOD);
      }
    }
  }

  registerMiss(player, customLabel = 'MISS') {
    this.combo = 0;
    this.missCount += 1;
    this.lastGrade = GRADES.MISS;
    this.lastGradeTimer = 0.9;
    this.effects.spawnFloatingText(player.x, player.y - 190, customLabel, GRADES.MISS.color, 1.0);
  }

  setGradeFeedback(grade, x, y, suffix = '') {
    this.lastGrade = grade;
    this.lastGradeTimer = 0.95;
    const text = suffix ? `${grade.label} ${suffix}` : grade.label;
    this.effects.spawnFloatingText(x, y, text, grade.color, grade.id === 'PERFECT' ? 1.16 : 1.0);
  }

  adjustStamina(player, delta) {
    player.stamina = Math.max(0, Math.min(player.maxStamina, player.stamina + delta));
  }

  update(dt, player) {
    if (this.lastGradeTimer > 0) {
      this.lastGradeTimer = Math.max(0, this.lastGradeTimer - dt);
    }
    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - dt);
    }
    if (this.useStamina && player && player.state === FIGHTER_STATES.IDLE) {
      this.adjustStamina(player, FIGHTER_DEFAULTS.staminaRegenPerSec * dt);
    }
  }

  resolveOpponentStrike(player, opponent, cue, audio) {
    if (!cue || cue.strikeTriggered) return;
    if (cue.type === CUE_TYPES.FEINT) {
      cue.strikeTriggered = true;
      if (!cue.resolved) {
        cue.resolved = true;
        this.combo += 1;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        const pts = Math.round(GRADES.FEINT_BAITED.score * this.getComboMultiplier());
        this.score += pts;
        this.setGradeFeedback(GRADES.FEINT_BAITED, player.x, player.y - 190, `+${pts}`);
        this.cues.openCounterWindow(opponent.x - 10, opponent.y - 140, 0.52, GRADES.GOOD);
        if (audio) audio.playFeint();
      }
      return;
    }

    const isBlocking = player.state === FIGHTER_STATES.BLOCK;
    const collision = checkAttackCollision(
      opponent.hitbox,
      player.hurtbox,
      player.guardbox,
      isBlocking
    );

    // Fallback check when cue reaches strike frame even if fast-forwarded
    const strikePoint = collision.point || { x: player.x + 28, y: player.y - 140 };

    if (cue.resolved && cue.resolvedGrade && cue.resolvedGrade.id !== 'MISS') {
      cue.strikeTriggered = true;
      return;
    }

    if (player.state === FIGHTER_STATES.DODGE || !player.hurtbox.active) {
      cue.strikeTriggered = true;
      if (!cue.resolved) {
        cue.resolved = true;
        this.setGradeFeedback(GRADES.DODGE, player.x, player.y - 185);
      }
      return;
    }

    if (collision.blocked && (!this.requireExactLane || cue.type === player.blockLane || cue.type === CUE_TYPES.STANDARD)) {
      cue.strikeTriggered = true;
      cue.resolved = true;
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.setGradeFeedback(GRADES.GOOD, strikePoint.x, strikePoint.y - 45);
      this.cues.openCounterWindow(opponent.x - 10, opponent.y - 140, 0.6, GRADES.GOOD);
      this.effects.spawnImpactBurst(strikePoint.x, strikePoint.y, '#2ae8ff', 10, 200);
      if (audio) audio.playBlock(false);
      return;
    }

    if (collision.hit || cue.elapsed >= cue.telegraphDuration) {
      cue.strikeTriggered = true;
      cue.resolved = true;
      player.hp = Math.max(0, player.hp - cue.damage);
      if (this.useStamina) {
        this.adjustStamina(player, -14);
      }
      player.flashTimer = 0.16;
      player.setState(
        player.hp <= 0 ? FIGHTER_STATES.KO : FIGHTER_STATES.HIT,
        player.hp <= 0 ? 1.5 : FIGHTER_DEFAULTS.hitStunDuration
      );
      this.registerMiss(player, `HIT! -${cue.damage}`);
      this.hitStopTimer = 0.055;
      this.effects.triggerShake(10, 0.22);
      this.effects.triggerFlash('#ff4f6d', 0.22);
      this.effects.spawnImpactBurst(strikePoint.x, strikePoint.y, '#ff4f6d', 16, 260);
      if (audio) audio.playPlayerHit();
    }
  }
}
