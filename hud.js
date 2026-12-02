/**
 * HUD state tracker & renderer: health bars, score, timer, combo, grade indicator, and tutorial overlay.
 */

export class HudManager {
  constructor(callbacks = {}) {
    this.root = document.getElementById('hudLayer');
    this.callbacks = callbacks;
    this.visible = false;
    this.elements = {};
    this.build();
  }

  build() {
    if (!this.root) return;
    this.root.innerHTML = `
      <div class="hud-container" id="hudContainer">
        <div class="hud-top">
          <div class="fighter-hud fighter-hud-left">
            <div class="fighter-meta">
              <span class="fighter-name" id="hudPlayerName">KAI RENO</span>
              <span class="fighter-hp-text" id="hudPlayerHpText">100/100</span>
            </div>
            <div class="bar-track bar-hp">
              <div class="bar-fill bar-player-hp" id="hudPlayerHpFill" style="width: 100%"></div>
            </div>
            <div class="stamina-wrap" id="hudStaminaWrap" hidden>
              <div class="stamina-label">FOCUS</div>
              <div class="bar-track bar-stamina">
                <div class="bar-fill bar-stamina-fill" id="hudStaminaFill" style="width: 100%"></div>
              </div>
            </div>
          </div>

          <div class="hud-center">
            <div class="level-badge" id="hudLevelBadge">LVL 1 • GYM WARM-UP</div>
            <div class="hud-readouts">
              <div class="readout-box">
                <span class="readout-label">SCORE</span>
                <span class="readout-value" id="hudScore">0</span>
              </div>
              <div class="readout-box">
                <span class="readout-label" id="hudTimerLabel">MODE</span>
                <span class="readout-value" id="hudTimer">FREE</span>
              </div>
            </div>
            <div class="combo-pill" id="hudComboPill" hidden>
              <span id="hudComboText">3 COMBO • x1.5</span>
            </div>
          </div>

          <div class="fighter-hud fighter-hud-right">
            <div class="fighter-meta">
              <span class="fighter-hp-text" id="hudOpponentHpText">80/80</span>
              <span class="fighter-name" id="hudOpponentName">COACH VANCE</span>
            </div>
            <div class="bar-track bar-hp bar-hp-right">
              <div class="bar-fill bar-opponent-hp" id="hudOpponentHpFill" style="width: 100%"></div>
            </div>
            <div class="phase-pill" id="hudPhasePill" hidden>PHASE 1 / 3</div>
          </div>
        </div>

        <div class="hud-controls-bar" id="hudControlsBar"></div>
        <div class="grade-banner" id="hudGradeBanner" hidden></div>
        <div class="tutorial-card" id="hudTutorialCard" hidden></div>
        <div class="phase-banner" id="hudPhaseBanner" hidden></div>
      </div>
    `;

    this.elements = {
      container: document.getElementById('hudContainer'),
      playerName: document.getElementById('hudPlayerName'),
      playerHpText: document.getElementById('hudPlayerHpText'),
      playerHpFill: document.getElementById('hudPlayerHpFill'),
      staminaWrap: document.getElementById('hudStaminaWrap'),
      staminaFill: document.getElementById('hudStaminaFill'),
      levelBadge: document.getElementById('hudLevelBadge'),
      score: document.getElementById('hudScore'),
      timerLabel: document.getElementById('hudTimerLabel'),
      timer: document.getElementById('hudTimer'),
      comboPill: document.getElementById('hudComboPill'),
      comboText: document.getElementById('hudComboText'),
      opponentName: document.getElementById('hudOpponentName'),
      opponentHpText: document.getElementById('hudOpponentHpText'),
      opponentHpFill: document.getElementById('hudOpponentHpFill'),
      phasePill: document.getElementById('hudPhasePill'),
      controlsBar: document.getElementById('hudControlsBar'),
      gradeBanner: document.getElementById('hudGradeBanner'),
      tutorialCard: document.getElementById('hudTutorialCard'),
      phaseBanner: document.getElementById('hudPhaseBanner')
    };

    this.buildControlsBar();
    this.setVisible(false);
  }

  buildControlsBar() {
    const bar = this.elements.controlsBar;
    if (!bar) return;
    bar.innerHTML = `
      <div class="hud-hints">
        <span><b>A/←</b> Block High</span>
        <span><b>D/→</b> Block Low</span>
        <span><b>SPACE</b> Counter</span>
        <span><b>S/↓</b> Dodge</span>
      </div>
      <div class="hud-actions">
        <button type="button" class="hud-btn" id="hudBtnTouch" title="Toggle On-Screen Touch Controls">TOUCH</button>
        <button type="button" class="hud-btn" id="hudBtnMute" title="Toggle Sound">SOUND: ON</button>
        <button type="button" class="hud-btn" id="hudBtnRestart" title="Restart Level (R)">RESTART</button>
        <button type="button" class="hud-btn" id="hudBtnPause" title="Pause (P / Esc)">PAUSE</button>
      </div>
    `;

    this.elements.btnTouch = document.getElementById('hudBtnTouch');
    this.elements.btnMute = document.getElementById('hudBtnMute');
    this.elements.btnRestart = document.getElementById('hudBtnRestart');
    this.elements.btnPause = document.getElementById('hudBtnPause');

    this.elements.btnRestart.addEventListener('click', () => {
      if (this.callbacks.onRestart) this.callbacks.onRestart();
    });
    this.elements.btnPause.addEventListener('click', () => {
      if (this.callbacks.onPause) this.callbacks.onPause();
    });
    this.elements.btnMute.addEventListener('click', () => {
      if (this.callbacks.onToggleMute) this.callbacks.onToggleMute();
    });
    this.elements.btnTouch.addEventListener('click', () => {
      if (this.callbacks.onToggleTouch) this.callbacks.onToggleTouch();
    });
  }

  setMuteLabel(muted) {
    if (this.elements.btnMute) {
      this.elements.btnMute.textContent = muted ? 'SOUND: OFF' : 'SOUND: ON';
      this.elements.btnMute.classList.toggle('is-muted', muted);
    }
  }

  setTouchLabel(enabled) {
    if (this.elements.btnTouch) {
      this.elements.btnTouch.textContent = enabled ? 'TOUCH: ON' : 'TOUCH';
      this.elements.btnTouch.style.borderColor = enabled ? 'var(--accent-cyan)' : '';
    }
  }

  showTutorialStep(stepIndex, onDismiss) {
    const card = this.elements.tutorialCard;
    if (!card) return;
    const steps = [
      {
        title: 'STEP 1: TIME YOUR BLOCK',
        body: 'Watch the shrinking ring! Press <b>A / ←</b> or <b>D / →</b> as it hits the circle to block.'
      },
      {
        title: 'STEP 2: LAND A COUNTER',
        body: 'Clean blocks open a golden <b>COUNTER!</b> arc. Press <b>SPACE</b> quickly to strike back!'
      },
      {
        title: 'STEP 3: SLIP & FINISH',
        body: 'Press <b>S / ↓</b> to dodge anytime. Chain combos to KO Coach Vance — no timer pressure!'
      }
    ];
    if (stepIndex < 0 || stepIndex >= steps.length) {
      card.hidden = true;
      return;
    }
    const step = steps[stepIndex];
    card.hidden = false;
    card.innerHTML = `
      <div class="tutorial-header">
        <span>${step.title}</span>
        <button type="button" class="tutorial-close" id="btnCloseTutorial">HIDE</button>
      </div>
      <p class="tutorial-body">${step.body}</p>
    `;
    const btn = document.getElementById('btnCloseTutorial');
    if (btn) {
      btn.addEventListener('click', () => {
        card.hidden = true;
        if (onDismiss) onDismiss();
      });
    }
  }

  hideTutorial() {
    if (this.elements.tutorialCard) {
      this.elements.tutorialCard.hidden = true;
    }
  }

  showPhaseBanner(title, subtitle = '') {
    const el = this.elements.phaseBanner;
    if (!el) return;
    el.hidden = false;
    el.innerHTML = `<div class="phase-banner-title">${title}</div>${subtitle ? `<div class="phase-banner-sub">${subtitle}</div>` : ''}`;
    el.classList.remove('is-animating');
    void el.offsetWidth;
    el.classList.add('is-animating');
    clearTimeout(this._phaseTimeout);
    this._phaseTimeout = setTimeout(() => {
      el.hidden = true;
    }, 1900);
  }

  setVisible(visible) {
    this.visible = Boolean(visible);
    if (this.elements.container) {
      this.elements.container.style.display = this.visible ? 'flex' : 'none';
    }
  }

  update({ level, player, opponent, combat, timeRemaining, bossPhase }) {
    if (!this.visible || !level) return;

    this.elements.playerName.textContent = player.name;
    this.elements.playerHpText.textContent = `${Math.ceil(player.hp)}/${player.maxHp}`;
    const pPct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
    this.elements.playerHpFill.style.width = `${pPct}%`;

    this.elements.opponentName.textContent = opponent.name;
    this.elements.opponentHpText.textContent = `${Math.ceil(opponent.hp)}/${opponent.maxHp}`;
    const oPct = Math.max(0, Math.min(100, (opponent.hp / opponent.maxHp) * 100));
    this.elements.opponentHpFill.style.width = `${oPct}%`;

    this.elements.staminaWrap.hidden = !level.useStamina;
    if (level.useStamina) {
      const sPct = Math.max(0, Math.min(100, (player.stamina / player.maxStamina) * 100));
      this.elements.staminaFill.style.width = `${sPct}%`;
      this.elements.staminaFill.classList.toggle('is-low', sPct < 25);
    }

    this.elements.levelBadge.textContent = `LVL ${level.id} • ${level.name.toUpperCase()}`;
    this.elements.score.textContent = combat.score.toLocaleString();

    if (level.hasTimer) {
      this.elements.timerLabel.textContent = 'TIME';
      const secs = Math.max(0, Math.ceil(timeRemaining));
      const m = Math.floor(secs / 60);
      const s = String(secs % 60).padStart(2, '0');
      this.elements.timer.textContent = `${m}:${s}`;
      this.elements.timer.classList.toggle('is-urgent', secs <= 10);
    } else {
      this.elements.timerLabel.textContent = 'MODE';
      this.elements.timer.textContent = 'TRAINING';
      this.elements.timer.classList.remove('is-urgent');
    }

    if (combat.combo >= 2) {
      this.elements.comboPill.hidden = false;
      this.elements.comboText.textContent = `${combat.combo} COMBO • x${combat.getComboMultiplier().toFixed(1)}`;
    } else {
      this.elements.comboPill.hidden = true;
    }

    if (level.bossPhases && bossPhase) {
      this.elements.phasePill.hidden = false;
      this.elements.phasePill.textContent = `PHASE ${bossPhase} / 3`;
    } else {
      this.elements.phasePill.hidden = true;
    }

    if (combat.lastGrade && combat.lastGradeTimer > 0) {
      this.elements.gradeBanner.hidden = false;
      this.elements.gradeBanner.textContent = combat.lastGrade.label;
      this.elements.gradeBanner.style.color = combat.lastGrade.color;
    } else {
      this.elements.gradeBanner.hidden = true;
    }
  }
}
