/**
 * Opponent AI attack scheduler: manages telegraphs, combo chains, feints, and championship phases.
 */
(function (G) {
  'use strict';

  const CUE_TYPES = G.CUE_TYPES;
  const FIGHTER_STATES = G.FIGHTER_STATES;

  class OpponentAI {
    constructor() {
      this.cooldown = 1.1;
      this.comboRemaining = 0;
      this.phase = 1;
      this.pendingComboGap = 0;
      this.timingScale = 1.0;
    }

    setTimingScale(scale) {
      this.timingScale = scale || 1.0;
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

      const speedScale = nextPhase === 1 ? 1.0 : nextPhase === 2 ? 0.9 : 0.82;
      const comboBonus = nextPhase === 1 ? 0 : 0.12;
      return { phase: nextPhase, speedScale: speedScale, comboBonus: comboBonus, phaseChanged: phaseChanged };
    }

    pickAttackType(aiConfig) {
      const types = aiConfig.allowedTypes || [CUE_TYPES.STANDARD];
      if (aiConfig.feintChance > 0 && types.indexOf(CUE_TYPES.FEINT) !== -1 && Math.random() < aiConfig.feintChance) {
        return CUE_TYPES.FEINT;
      }
      const nonFeint = types.filter(function (t) { return t !== CUE_TYPES.FEINT; });
      if (nonFeint.length === 0) return CUE_TYPES.STANDARD;
      return nonFeint[Math.floor(Math.random() * nonFeint.length)];
    }

    update(dt, ctx) {
      const level = ctx.level;
      const player = ctx.player;
      const opponent = ctx.opponent;
      const cues = ctx.cues;
      const combat = ctx.combat;
      const audio = ctx.audio;
      const onPhaseChange = ctx.onPhaseChange;

      if (opponent.state === FIGHTER_STATES.KO || player.state === FIGHTER_STATES.KO) return;

      const mods = this.getPhaseModifiers(level, opponent);
      if (mods.phaseChanged && onPhaseChange) {
        onPhaseChange(mods.phase);
      }

      if (cues.activeCue) {
        const cueY = cues.activeCue.type === CUE_TYPES.LOW ? player.y - 102 : player.y - 148;
        cues.updatePosition((player.x + opponent.x) * 0.5 - 24, cueY);
        const punchDur = level.ai.punchDuration || 0.26;
        const strikeDelay = Math.min(0.08, punchDur * 0.3);
        const cueEndDelay = Math.max(0.16, punchDur * 0.92);

        if (!cues.activeCue.punchStarted && cues.activeCue.elapsed >= cues.activeCue.telegraphDuration) {
          const cue = cues.activeCue;
          cue.punchStarted = true;
          if (cue.type === CUE_TYPES.FEINT) {
            opponent.setState(FIGHTER_STATES.FEINT, 0.22);
            combat.resolveOpponentStrike(player, opponent, cue, audio);
          } else {
            opponent.setState(FIGHTER_STATES.PUNCH, punchDur, { attackLane: cue.type });
          }
        }

        if (
          cues.activeCue.punchStarted &&
          !cues.activeCue.strikeTriggered &&
          cues.activeCue.elapsed >= cues.activeCue.telegraphDuration + strikeDelay
        ) {
          const cue = cues.activeCue;
          opponent.updateCollisionBoxes();
          combat.resolveOpponentStrike(player, opponent, cue, audio);
        }

        if (cues.activeCue.elapsed >= cues.activeCue.telegraphDuration + cueEndDelay) {
          cues.activeCue = null;
          if (this.comboRemaining > 0) {
            this.pendingComboGap = level.ai.comboGap || 0.22;
          } else {
            const span = level.ai.maxDelay - level.ai.minDelay;
            this.cooldown = (level.ai.minDelay + Math.random() * span) * mods.speedScale;
          }
        }
        return;
      }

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
      const tScale = this.timingScale || 1.0;
      const telegraph = ai.telegraphDuration * mods.speedScale * tScale * (isFollowUp ? 0.92 : 1.0);
      const cueY = type === CUE_TYPES.LOW ? player.y - 102 : player.y - 148;

      opponent.setState(FIGHTER_STATES.WINDUP, telegraph, { attackLane: type });
      cues.spawnAttackCue({
        x: (player.x + opponent.x) * 0.5 - 24,
        y: cueY,
        type: type,
        telegraphDuration: telegraph,
        perfectWindow: ai.perfectWindow * tScale,
        goodWindow: ai.goodWindow * tScale,
        lateWindow: ai.lateWindow * tScale,
        damage: ai.attackDamage,
        isComboFollowUp: isFollowUp
      });

      if (audio) audio.playTelegraph(type);
    }
  }

  G.OpponentAI = OpponentAI;
})(window.G0209 = window.G0209 || {});
