/**
 * G0209: Boxing Timing — Main Game Orchestrator & Fixed-Timestep Loop
 */

import { CANVAS_WIDTH, CANVAS_HEIGHT, FIXED_DT, MAX_FRAME_DELTA } from './config.js';
import { SaveManager } from './storage.js';
import { InputManager } from './input.js';
import { AudioEngine } from './audio.js';
import { EffectsManager } from './particles.js';
import { CueSystem } from './cue.js';
import { CombatSystem } from './combat.js';
import { ArenaRenderer } from './arena.js';
import { Boxer, FIGHTER_STATES } from './fighter.js';
import { OpponentAI } from './ai.js';
import { LEVELS, getLevelById } from './levels.js';
import { HudManager } from './hud.js';
import { ScreenManager } from './screens.js';

export class BoxingGame {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');

    this.save = new SaveManager();
    this.input = new InputManager();
    this.audio = new AudioEngine(this.save);
    this.effects = new EffectsManager();
    this.cues = new CueSystem();
    this.combat = new CombatSystem(this.cues, this.effects);
    this.arena = new ArenaRenderer();
    this.ai = new OpponentAI();

    this.hud = new HudManager({
      onRestart: () => {
        this.audio.playUiClick();
        this.startLevel(this.currentLevel.id, false);
      },
      onPause: () => {
        this.audio.playUiClick();
        this.togglePause();
      },
      onToggleMute: () => {
        const muted = this.audio.toggleMute();
        this.hud.setMuteLabel(muted);
      },
      onToggleTouch: () => {
        this.audio.playUiClick();
        const next = !this.input.touchEnabled;
        this.input.setTouchVisible(next);
        this.hud.setTouchLabel(next);
      }
    });

    this.screens = new ScreenManager({
      onTitle: () => {
        this.audio.playUiClick();
        this.openTitle();
      },
      onLevelSelect: () => {
        this.audio.playUiClick();
        this.openLevelSelect();
      },
      onStartLevel: (levelId) => {
        this.audio.playUiClick();
        this.startLevel(levelId, true);
      },
      onNextLevel: () => {
        this.audio.playUiClick();
        const nextId = Math.min(LEVELS.length, this.currentLevel.id + 1);
        this.startLevel(nextId, true);
      },
      onRestart: () => {
        this.audio.playUiClick();
        this.startLevel(this.currentLevel.id, false);
      },
      onResume: () => {
        this.audio.playUiClick();
        this.resumeGame();
      },
      onToggleMute: () => {
        const muted = this.audio.toggleMute();
        this.hud.setMuteLabel(muted);
        return muted;
      }
    });

    this.currentLevel = getLevelById(1);
    this.player = new Boxer({ isPlayer: true, x: 325, y: 396 });
    this.opponent = new Boxer({ isPlayer: false, x: 635, y: 396, ...this.currentLevel.opponent });

    this.dpr = 1;
    this.accumulator = 0;
    this.lastTime = 0;
    this.rafId = null;
    this.mode = 'title'; // 'title' | 'menu' | 'transition' | 'playing' | 'paused' | 'ended'
    this.timeRemaining = 0;
    this.tutorialStep = 0;
    this.tutorialDismissed = false;
    this.endDelayTimer = 0;
    this.pendingOutcome = null;

    this.bindResize();
    this.resizeCanvas();
    this.hud.setMuteLabel(this.audio.muted);
    this.openTitle();
  }

  bindResize() {
    window.addEventListener('resize', () => this.resizeCanvas());
  }

  resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.dpr = dpr;
    this.canvas.width = CANVAS_WIDTH * dpr;
    this.canvas.height = CANVAS_HEIGHT * dpr;
  }

  openTitle() {
    this.mode = 'title';
    this.currentLevel = getLevelById(this.save.data.unlockedLevel);
    this.setupFightersForLevel(this.currentLevel);
    this.hud.setVisible(false);
    this.input.setTouchVisible(false);
    this.effects.clear();
    this.cues.clear();
    this.screens.showTitle({
      totalStars: this.save.getTotalStars(),
      unlockedLevel: this.save.data.unlockedLevel,
      muted: this.audio.muted
    });
  }

  openLevelSelect() {
    this.mode = 'menu';
    this.hud.setVisible(false);
    this.input.setTouchVisible(false);
    this.screens.showLevelSelect(LEVELS, this.save);
  }

  setupFightersForLevel(level) {
    this.player.reset(100);
    this.opponent = new Boxer({
      isPlayer: false,
      x: 635,
      y: 396,
      ...level.opponent
    });
    this.opponent.reset(level.opponent.hp);
  }

  startLevel(levelId, withTransition = true) {
    this.currentLevel = getLevelById(levelId);
    this.setupFightersForLevel(this.currentLevel);
    this.combat.reset(this.currentLevel);
    this.effects.clear();
    this.arena.reset();
    this.ai.reset(this.currentLevel);
    this.input.clear();

    this.timeRemaining = this.currentLevel.hasTimer ? this.currentLevel.timeLimit : 0;
    this.tutorialStep = 0;
    this.tutorialDismissed = !this.currentLevel.tutorial;
    this.endDelayTimer = 0;
    this.pendingOutcome = null;

    this.hud.setVisible(true);
    this.hud.setMuteLabel(this.audio.muted);
    this.hud.hideTutorial();

    const beginPlay = () => {
      this.mode = 'playing';
      const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      if (isTouchDevice) {
        this.input.setTouchVisible(true);
      }
      this.audio.playBell();
      this.hud.showPhaseBanner(`ROUND ${this.currentLevel.id}`, this.currentLevel.name.toUpperCase());
      if (this.currentLevel.tutorial && !this.tutorialDismissed) {
        this.hud.showTutorialStep(0, () => {
          this.tutorialDismissed = true;
        });
      }
    };

    if (withTransition) {
      this.mode = 'transition';
      this.screens.showTransition(this.currentLevel, beginPlay);
    } else {
      this.screens.hideAll();
      beginPlay();
    }
  }

  togglePause() {
    if (this.mode === 'playing') {
      this.mode = 'paused';
      this.screens.showPause({ level: this.currentLevel, muted: this.audio.muted });
    } else if (this.mode === 'paused') {
      this.resumeGame();
    }
  }

  resumeGame() {
    if (this.mode !== 'paused') return;
    this.screens.hideAll();
    this.mode = 'playing';
    this.input.clear();
  }

  start() {
    this.lastTime = performance.now();
    const tick = (now) => {
      const rawDelta = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const clampedDelta = Math.min(MAX_FRAME_DELTA, Math.max(0, rawDelta));
      this.accumulator += clampedDelta;

      while (this.accumulator >= FIXED_DT) {
        this.update(FIXED_DT);
        this.accumulator -= FIXED_DT;
      }

      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  update(dt) {
    const actions = this.input.consumeActions();

    for (const action of actions) {
      if (action === 'pause' && (this.mode === 'playing' || this.mode === 'paused')) {
        this.togglePause();
        return;
      }
      if (action === 'restart' && (this.mode === 'playing' || this.mode === 'paused')) {
        this.startLevel(this.currentLevel.id, false);
        return;
      }
    }

    if (this.mode === 'paused') return;

    this.arena.update(dt, this.currentLevel);
    const shift = this.arena.getFighterStageOffset();
    this.player.setStageShift(shift.dx, shift.dy);
    this.opponent.setStageShift(shift.dx, shift.dy);
    this.effects.update(dt);

    if (this.mode === 'title' || this.mode === 'menu' || this.mode === 'transition') {
      this.player.update(dt);
      this.opponent.update(dt);
      return;
    }

    if (this.mode === 'ended') {
      this.player.update(dt);
      this.opponent.update(dt);
      if (this.endDelayTimer > 0) {
        this.endDelayTimer = Math.max(0, this.endDelayTimer - dt);
        if (this.endDelayTimer === 0 && this.pendingOutcome) {
          this.presentOutcome(this.pendingOutcome);
          this.pendingOutcome = null;
        }
      }
      return;
    }

    this.combat.update(dt, this.player);

    if (this.combat.hitStopTimer > 0) {
      this.hud.update({
        level: this.currentLevel,
        player: this.player,
        opponent: this.opponent,
        combat: this.combat,
        timeRemaining: this.timeRemaining,
        bossPhase: this.ai.phase
      });
      return;
    }

    this.processGameplayActions(actions);

    this.cues.update(dt);
    this.ai.update(dt, {
      level: this.currentLevel,
      player: this.player,
      opponent: this.opponent,
      cues: this.cues,
      combat: this.combat,
      audio: this.audio,
      onPhaseChange: (phase) => {
        this.audio.playCrowdCheer();
        this.hud.showPhaseBanner(`PHASE ${phase}`, 'CHAMPION INTENSITY RISING!');
      }
    });

    this.player.update(dt);
    this.opponent.update(dt);
    this.input.updateCueHighlights(this.cues.activeCue, this.cues.counterWindow);

    if (this.currentLevel.hasTimer) {
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    }

    this.checkBoutOutcome();

    this.hud.update({
      level: this.currentLevel,
      player: this.player,
      opponent: this.opponent,
      combat: this.combat,
      timeRemaining: this.timeRemaining,
      bossPhase: this.ai.phase
    });
  }

  processGameplayActions(actions) {
    for (const action of actions) {
      if (action === 'blockHigh' || action === 'blockLow') {
        const lane = action === 'blockHigh' ? 'high' : 'low';
        const hadCounterBefore = Boolean(this.cues.counterWindow);
        this.combat.handlePlayerBlock(this.player, this.opponent, lane, this.audio);
        if (!hadCounterBefore && this.cues.counterWindow && this.currentLevel.tutorial && !this.tutorialDismissed && this.tutorialStep === 0) {
          this.tutorialStep = 1;
          this.hud.showTutorialStep(1, () => { this.tutorialDismissed = true; });
        }
      } else if (action === 'counter') {
        const hadCounter = Boolean(this.cues.counterWindow);
        this.combat.handlePlayerCounter(this.player, this.opponent, this.audio);
        if (hadCounter && this.currentLevel.tutorial && !this.tutorialDismissed && this.tutorialStep === 1) {
          this.tutorialStep = 2;
          this.hud.showTutorialStep(2, () => { this.tutorialDismissed = true; });
        }
      } else if (action === 'dodge') {
        this.combat.handlePlayerDodge(this.player, this.opponent, this.audio);
        if (this.currentLevel.tutorial && !this.tutorialDismissed && this.tutorialStep === 2) {
          this.tutorialDismissed = true;
          this.hud.hideTutorial();
        }
      }
    }
  }

  checkBoutOutcome() {
    if (this.opponent.hp <= 0) {
      this.triggerBoutEnd({
        won: true,
        reason: `${this.opponent.name} knocked out!`
      });
      return;
    }

    if (this.player.hp <= 0) {
      this.triggerBoutEnd({
        won: false,
        reason: 'Your guard broke — watch the shrinking timing circle and counter!'
      });
      return;
    }

    if (this.currentLevel.hasTimer && this.timeRemaining <= 0) {
      const playerPct = this.player.hp / this.player.maxHp;
      const oppPct = this.opponent.hp / this.opponent.maxHp;
      if (this.combat.score >= this.currentLevel.targetScore || playerPct >= oppPct) {
        this.triggerBoutEnd({
          won: true,
          reason: `Decision victory! Survived the ${this.currentLevel.timeLimit}s round with ${this.combat.score.toLocaleString()} pts.`
        });
      } else {
        this.triggerBoutEnd({
          won: false,
          reason: `Time expired! Score ${this.currentLevel.targetScore.toLocaleString()}+ or finish with higher HP to win.`
        });
      }
    }
  }

  triggerBoutEnd(outcome) {
    this.mode = 'ended';
    this.cues.clear();
    this.hud.hideTutorial();
    this.pendingOutcome = outcome;
    this.endDelayTimer = 0.85;

    if (outcome.won) {
      this.player.setState(FIGHTER_STATES.VICTORY, 5);
      if (this.opponent.hp > 0) {
        this.opponent.setState(FIGHTER_STATES.HIT, 0.5);
      }
      this.audio.playKO();
      this.audio.playVictoryFanfare();
      if (this.currentLevel.id === LEVELS.length) {
        this.effects.spawnConfetti(CANVAS_WIDTH, 90);
      }
    } else {
      this.opponent.setState(FIGHTER_STATES.VICTORY, 5);
      this.audio.playBell();
      this.audio.playDefeatTone();
    }
  }

  computeStars(score, level) {
    const [s1, s2, s3] = level.starThresholds;
    if (score >= s3) return 3;
    if (score >= s2) return 2;
    if (score >= s1) return 1;
    return 1;
  }

  presentOutcome(outcome) {
    if (outcome.won) {
      const stars = this.computeStars(this.combat.score, this.currentLevel);
      this.save.recordLevelWin(this.currentLevel.id, this.combat.score, stars, LEVELS.length);
      this.screens.showWin({
        level: this.currentLevel,
        score: this.combat.score,
        stars,
        maxCombo: this.combat.maxCombo,
        perfectCount: this.combat.perfectCount,
        isFinalLevel: this.currentLevel.id === LEVELS.length,
        reason: outcome.reason
      });
    } else {
      this.screens.showLose({
        level: this.currentLevel,
        score: this.combat.score,
        reason: outcome.reason
      });
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    const shake = this.effects.getShakeOffset();
    ctx.translate(shake.x, shake.y);

    this.arena.renderBackground(ctx, this.currentLevel);
    this.arena.renderRing(ctx, this.currentLevel);

    this.opponent.render(ctx);
    this.player.render(ctx);

    if (this.mode === 'playing') {
      this.cues.render(ctx);
    }

    this.effects.render(ctx, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.restore();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const game = new BoxingGame();
  game.start();
  window.__g0209Game = game;
});
