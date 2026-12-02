/**
 * Screen overlay manager: Title, Level Select, Pause, Transitions, Win & Lose modals.
 */

export class ScreenManager {
  constructor(callbacks = {}) {
    this.root = document.getElementById('screenLayer');
    this.callbacks = callbacks;
  }

  hideAll() {
    if (!this.root) return;
    this.root.innerHTML = '';
    this.root.classList.remove('is-blocking');
  }

  showTitle({ totalStars, unlockedLevel, muted }) {
    if (!this.root) return;
    this.root.classList.add('is-blocking');
    this.root.innerHTML = `
      <div class="title-screen">
        <div class="title-card">
          <div class="title-badges">
            <span class="badge badge-id">G0209</span>
            <span class="badge badge-genre">SPORTS</span>
            <span class="badge badge-stars">★ ${totalStars} / 15</span>
          </div>
          <h1 class="game-logo">BOXING <span>TIMING</span></h1>
          <p class="game-tagline">Block and counter attacks using visual timing cues.</p>

          <div class="controls-strip">
            <div class="ctrl-chip"><b>A / ←</b> High Block</div>
            <div class="ctrl-chip"><b>D / →</b> Low Block</div>
            <div class="ctrl-chip"><b>SPACE</b> Counter</div>
            <div class="ctrl-chip"><b>S / ↓</b> Dodge</div>
          </div>

          <div class="title-actions">
            <button type="button" class="btn btn-primary btn-lg" id="btnPlayNow">
              ${unlockedLevel > 1 ? `CONTINUE (LEVEL ${unlockedLevel})` : 'START LEVEL 1'}
            </button>
            <button type="button" class="btn btn-secondary" id="btnLevelSelect">LEVEL SELECT</button>
            <button type="button" class="btn btn-ghost" id="btnTitleMute">${muted ? 'SOUND: OFF' : 'SOUND: ON'}</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btnPlayNow').addEventListener('click', () => {
      if (this.callbacks.onStartLevel) this.callbacks.onStartLevel(unlockedLevel);
    });
    document.getElementById('btnLevelSelect').addEventListener('click', () => {
      if (this.callbacks.onLevelSelect) this.callbacks.onLevelSelect();
    });
    document.getElementById('btnTitleMute').addEventListener('click', () => {
      if (this.callbacks.onToggleMute) {
        const nowMuted = this.callbacks.onToggleMute();
        document.getElementById('btnTitleMute').textContent = nowMuted ? 'SOUND: OFF' : 'SOUND: ON';
      }
    });
  }

  showLevelSelect(levels, saveManager) {
    if (!this.root) return;
    this.root.classList.add('is-blocking');

    const cardsHtml = levels.map((lvl) => {
      const unlocked = saveManager.isUnlocked(lvl.id);
      const record = saveManager.getLevelRecord(lvl.id);
      return `
        <button
          type="button"
          class="level-card ${unlocked ? 'is-unlocked' : 'is-locked'}"
          data-level-id="${lvl.id}"
          ${unlocked ? '' : 'disabled'}
        >
          <div class="level-card-top">
            <span class="level-num">LVL ${lvl.id}</span>
            <span class="level-stars">${'★'.repeat(record.stars)}${'☆'.repeat(3 - record.stars)}</span>
          </div>
          <div class="level-card-name">${lvl.name}</div>
          <div class="level-card-sub">${lvl.subtitle}</div>
          <div class="level-card-foot">
            ${unlocked ? `Best: ${record.bestScore.toLocaleString()}` : 'LOCKED'}
          </div>
        </button>
      `;
    }).join('');

    this.root.innerHTML = `
      <div class="modal-backdrop">
        <div class="level-select-panel">
          <div class="panel-header">
            <div>
              <div class="modal-tag">5-BOUT CAMPAIGN</div>
              <h2 class="panel-title">SELECT YOUR BOUT</h2>
            </div>
            <button type="button" class="btn btn-ghost" id="btnBackToTitle">BACK</button>
          </div>
          <div class="levels-grid">${cardsHtml}</div>
        </div>
      </div>
    `;

    document.getElementById('btnBackToTitle').addEventListener('click', () => {
      if (this.callbacks.onTitle) this.callbacks.onTitle();
    });

    this.root.querySelectorAll('.level-card.is-unlocked').forEach((btn) => {
      btn.addEventListener('click', () => {
        const levelId = Number(btn.dataset.levelId);
        if (this.callbacks.onStartLevel) this.callbacks.onStartLevel(levelId);
      });
    });
  }

  showPause({ level, muted }) {
    if (!this.root) return;
    this.root.classList.add('is-blocking');
    this.root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-tag">BOUT PAUSED</div>
          <h2 class="modal-title">CORNER BREAK</h2>
          <p class="modal-subtitle">Level ${level.id}: ${level.name}</p>
          <div class="modal-actions">
            <button type="button" class="btn btn-primary" id="btnPauseResume">RESUME</button>
            <button type="button" class="btn btn-secondary" id="btnPauseRestart">RESTART</button>
            <button type="button" class="btn btn-ghost" id="btnPauseMute">${muted ? 'SOUND: OFF' : 'SOUND: ON'}</button>
            <button type="button" class="btn btn-ghost" id="btnPauseLevels">LEVEL SELECT</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btnPauseResume').addEventListener('click', () => {
      if (this.callbacks.onResume) this.callbacks.onResume();
    });
    document.getElementById('btnPauseRestart').addEventListener('click', () => {
      if (this.callbacks.onRestart) this.callbacks.onRestart();
    });
    document.getElementById('btnPauseMute').addEventListener('click', () => {
      if (this.callbacks.onToggleMute) {
        const nowMuted = this.callbacks.onToggleMute();
        document.getElementById('btnPauseMute').textContent = nowMuted ? 'SOUND: OFF' : 'SOUND: ON';
      }
    });
    document.getElementById('btnPauseLevels').addEventListener('click', () => {
      if (this.callbacks.onLevelSelect) this.callbacks.onLevelSelect();
    });
  }

  renderStars(stars) {
    let html = '';
    for (let i = 1; i <= 3; i += 1) {
      html += `<span class="star ${i <= stars ? 'is-earned' : ''}">★</span>`;
    }
    return `<div class="stars-row">${html}</div>`;
  }

  showWin({ level, score, stars, maxCombo, perfectCount, isFinalLevel, reason }) {
    if (!this.root) return;
    this.root.classList.add('is-blocking');
    this.root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card modal-win ${isFinalLevel ? 'modal-champion' : ''}">
          <div class="modal-tag">${isFinalLevel ? 'CHAMPIONSHIP BELT EARNED' : 'BOUT VICTORY'}</div>
          <h2 class="modal-title">${isFinalLevel ? 'REGIONAL CHAMPION!' : `LEVEL ${level.id} CLEAR!`}</h2>
          <p class="modal-subtitle">${reason || `${level.opponent.name} defeated!`}</p>
          ${this.renderStars(stars)}
          <div class="stats-grid">
            <div class="stat-cell"><span>SCORE</span><b>${score.toLocaleString()}</b></div>
            <div class="stat-cell"><span>MAX COMBO</span><b>${maxCombo}x</b></div>
            <div class="stat-cell"><span>PERFECTS</span><b>${perfectCount}</b></div>
          </div>
          <div class="modal-actions">
            ${!isFinalLevel ? '<button type="button" class="btn btn-primary" id="btnNextLevel">NEXT LEVEL</button>' : ''}
            <button type="button" class="btn btn-secondary" id="btnWinRestart">RESTART</button>
            <button type="button" class="btn btn-ghost" id="btnWinLevels">LEVEL SELECT</button>
          </div>
        </div>
      </div>
    `;

    const nextBtn = document.getElementById('btnNextLevel');
    if (nextBtn && this.callbacks.onNextLevel) {
      nextBtn.addEventListener('click', () => this.callbacks.onNextLevel());
    }
    document.getElementById('btnWinRestart').addEventListener('click', () => {
      if (this.callbacks.onRestart) this.callbacks.onRestart();
    });
    document.getElementById('btnWinLevels').addEventListener('click', () => {
      if (this.callbacks.onLevelSelect) this.callbacks.onLevelSelect();
    });
  }

  showLose({ level, score, reason }) {
    if (!this.root) return;
    this.root.classList.add('is-blocking');
    this.root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-card modal-lose">
          <div class="modal-tag tag-lose">BOUT STOPPED</div>
          <h2 class="modal-title">ROUND LOST</h2>
          <p class="modal-subtitle">${reason || 'Keep your eyes on the shrinking timing ring!'}</p>
          <div class="stats-grid">
            <div class="stat-cell"><span>LEVEL</span><b>${level.id}: ${level.name}</b></div>
            <div class="stat-cell"><span>SCORE</span><b>${score.toLocaleString()}</b></div>
          </div>
          <div class="modal-actions">
            <button type="button" class="btn btn-primary" id="btnLoseRestart">TRY AGAIN</button>
            <button type="button" class="btn btn-ghost" id="btnLoseLevels">LEVEL SELECT</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btnLoseRestart').addEventListener('click', () => {
      if (this.callbacks.onRestart) this.callbacks.onRestart();
    });
    document.getElementById('btnLoseLevels').addEventListener('click', () => {
      if (this.callbacks.onLevelSelect) this.callbacks.onLevelSelect();
    });
  }

  showTransition(level, onReady) {
    if (!this.root) {
      if (onReady) onReady();
      return;
    }
    this.root.classList.add('is-blocking');
    this.root.innerHTML = `
      <div class="transition-curtain">
        <div class="transition-card">
          <div class="transition-kicker">BOUT ${level.id} OF 5</div>
          <h2 class="transition-title">${level.name.toUpperCase()}</h2>
          <p class="transition-vs">VS ${level.opponent.name} — <span>${level.opponent.title}</span></p>
          <p class="transition-desc">${level.description}</p>
        </div>
      </div>
    `;

    clearTimeout(this._transitionTimer);
    this._transitionTimer = setTimeout(() => {
      this.hideAll();
      if (onReady) onReady();
    }, 1350);
  }
}
