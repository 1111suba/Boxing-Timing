/**
 * Opponent AI attack scheduler: manages telegraphs, combo chains, feints, and championship phases.
 */

import { CUE_TYPES } from './config.js';
import { FIGHTER_STATES } from './fighter.js';

export class OpponentAI {
  constructor() {
    this.cooldown = 1.1;
    this.comboRemaining = 0;
    this.phase = 1;
    this.pendingComboGap = 0;
  }

  reset(level) {
    this.cooldown = level && level.tutorial ? 1.2 : 0.9;
    this.comboRemaining = 0;
    this.phase = 1;
    this.pendingComboGap = 0;
  }

  getPhaseModifiers(level, opponent) {
    if (!level.bossPhases) {
      return { phase: 1, speedScale: 1.0, comboBonus: 0, phaseChanged: false };
    }
    const hpRatio = opponent.hp / opponent.maxHp;
    const nextPhase = hpRatio > 0.66 ? 1 : hpRatio > 0.33 ? 2 : 3;
    const phaseChanged = nextPhase !== this.phase;
    this.phase = nextPhase;

    const speedScale = nextPhase === 1 ? 1.0 : nextPhase === 2 ? 0.92 : 0.85;
    const comboBonus = nextPhase === 1 ? 0 : 0.12;
    return { phase: nextPhase, speedScale, comboBonus, phaseChanged };
  }

  pickAttackType(aiConfig) {
    const types = aiConfig.allowedTypes || [CUE_TYPES.STANDARD];
    if (aiConfig.feintChance > 0 && types.includes(CUE_TYPES.FEINT) && Math.random() < aiConfig.feintChance) {
      return CUE_TYPES.FEINT;
    }
    const nonFeint = types.filter((t) => t !== CUE_TYPES.FEINT);
    if (nonFeint.length === 0) return CUE_TYPES.STANDARD;
    return nonFeint[Math.floor(Math.random() * nonFeint.length)];
  }

  update(dt, { level, player, opponent, cues, combat, audio, onPhaseChange }) {
    if (opponent.state === FIGHTER_STATES.KO || player.state === FIGHTER_STATES.KO) return;

    const mods = this.getPhaseModifiers(level, opponent);
    if (mods.phaseChanged && onPhaseChange) {
      onPhaseChange(mods.phase);
    }

    // Update active cue position as stage/fighters move
    if (cues.activeCue) {
      const cueY = cues.activeCue.type === CUE_TYPES.LOW ? player.y - 102 : player.y - 148;
      cues.updatePosition((player.x + opponent.x) * 0.5 - 24, cueY);

      if (!cues.activeCue.punchStarted && cues.activeCue.elapsed >= cues.activeCue.telegraphDuration) {
        const cue = cues.activeCue;
        cue.punchStarted = true;
        if (cue.type === CUE_TYPES.FEINT) {
          opponent.setState(FIGHTER_STATES.FEINT, 0.25);
          combat.resolveOpponentStrike(player, opponent, cue, audio);
        } else {
          opponent.setState(FIGHTER_STATES.PUNCH, 0.28, { attackLane: cue.type });
        }
      }

      if (
        cues.activeCue.punchStarted &&
        !cues.activeCue.strikeTriggered &&
        cues.activeCue.elapsed >= cues.activeCue.telegraphDuration + 0.08
      ) {
        const cue = cues.activeCue;
        opponent.updateCollisionBoxes();
        combat.resolveOpponentStrike(player, opponent, cue, audio);
      }

      if (cues.activeCue.elapsed >= cues.activeCue.telegraphDuration + 0.26) {
        cues.activeCue = null;
        if (this.comboRemaining > 0) {
          this.pendingComboGap = 0.24;
        } else {
          const span = level.ai.maxDelay - level.ai.minDelay;
          this.cooldown = (level.ai.minDelay + Math.random() * span) * mods.speedScale;
        }
      }
      return;
    }

    // Don't start an attack while opponent is stunned or player is mid-counter
    if (opponent.state === FIGHTER_STATES.HIT || opponent.state === FIGHTER_STATES.PUNCH) {
      return;
    }

    if (this.pendingComboGap > 0) {
      this.pendingComboGap = Math.max(0, this.pendingComboGap - dt);
      if (this.pendingComboGap === 0) {
        this.launchAttack(level, player, opponent, cues, audio, mods, true);
      }
      return;
    }

    this.cooldown = Math.max(0, this.cooldown - dt);
    if (this.cooldown === 0) {
      const rollCombo = Math.random() < (level.ai.comboChance + mods.comboBonus);
      if (rollCombo && level.ai.maxComboLen > 1) {
        this.comboRemaining = 1 + Math.floor(Math.random() * (level.ai.maxComboLen - 1));
      } else {
        this.comboRemaining = 0;
      }
      this.launchAttack(level, player, opponent, cues, audio, mods, false);
    }
  }

  launchAttack(level, player, opponent, cues, audio, mods, isFollowUp) {
    if (isFollowUp && this.comboRemaining > 0) {
      this.comboRemaining -= 1;
    }

    const ai = level.ai;
    const type = this.pickAttackType(ai);
    const telegraph = ai.telegraphDuration * mods.speedScale * (isFollowUp ? 0.9 : 1.0);
    const cueY = type === CUE_TYPES.LOW ? player.y - 102 : player.y - 148;

    opponent.setState(FIGHTER_STATES.WINDUP, telegraph, { attackLane: type });
    cues.spawnAttackCue({
      x: (player.x + opponent.x) * 0.5 - 24,
      y: cueY,
      type,
      telegraphDuration: telegraph,
      perfectWindow: ai.perfectWindow,
      goodWindow: ai.goodWindow,
      lateWindow: ai.lateWindow,
      damage: ai.attackDamage,
      isComboFollowUp: isFollowUp
    });

    if (audio) audio.playTelegraph(type);
  }
}
