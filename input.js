/**
 * Unified keyboard and touch input manager with single-trigger action queue.
 */

import { KEY_BINDINGS } from './config.js';

export class InputManager {
  constructor() {
    this.queue = [];
    this.held = new Set();
    this.touchButtons = new Map();
    this.touchLayer = document.getElementById('touchLayer');
    this.touchEnabled = false;
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.initTouchControls();
  }

  initTouchControls() {
    if (!this.touchLayer) return;
    this.touchLayer.innerHTML = `
      <div class="touch-group touch-left">
        <button type="button" class="touch-btn touch-block-high" data-action="blockHigh">
          <span class="touch-title">BLOCK</span>
          <span class="touch-sub">HIGH [A/←]</span>
        </button>
        <button type="button" class="touch-btn touch-block-low" data-action="blockLow">
          <span class="touch-title">BLOCK</span>
          <span class="touch-sub">LOW [D/→]</span>
        </button>
      </div>
      <div class="touch-group touch-right">
        <button type="button" class="touch-btn touch-dodge" data-action="dodge">
          <span class="touch-title">DODGE</span>
          <span class="touch-sub">SLIP [S/↓]</span>
        </button>
        <button type="button" class="touch-btn touch-counter" data-action="counter">
          <span class="touch-title">COUNTER</span>
          <span class="touch-sub">STRIKE [SPACE]</span>
        </button>
      </div>
    `;

    const buttons = this.touchLayer.querySelectorAll('.touch-btn');
    buttons.forEach((btn) => {
      const action = btn.dataset.action;
      this.touchButtons.set(action, btn);
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        btn.classList.add('is-pressed');
        this.enqueue(action);
      });
      const release = () => btn.classList.remove('is-pressed');
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('pointerleave', release);
    });

    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    this.setTouchVisible(isTouch);
  }

  setTouchVisible(visible) {
    this.touchEnabled = Boolean(visible);
    if (!this.touchLayer) return;
    this.touchLayer.classList.toggle('is-active', this.touchEnabled);
  }

  pulseButton(action) {
    const btn = this.touchButtons.get(action);
    if (!btn) return;
    btn.classList.add('is-highlighted');
    setTimeout(() => btn.classList.remove('is-highlighted'), 220);
  }

  updateCueHighlights(activeCue, counterWindow) {
    if (!this.touchEnabled) return;
    const highBtn = this.touchButtons.get('blockHigh');
    const lowBtn = this.touchButtons.get('blockLow');
    const counterBtn = this.touchButtons.get('counter');

    if (highBtn) {
      highBtn.classList.toggle('is-highlighted', Boolean(activeCue && !activeCue.resolved && activeCue.type === 'high'));
    }
    if (lowBtn) {
      lowBtn.classList.toggle('is-highlighted', Boolean(activeCue && !activeCue.resolved && activeCue.type === 'low'));
    }
    if (counterBtn) {
      counterBtn.classList.toggle('is-highlighted', Boolean(counterWindow && !counterWindow.consumed));
    }
  }

  onKeyDown(event) {
    if (event.repeat) return;
    const code = event.code;
    this.held.add(code);

    const action = this.mapCodeToAction(code);
    if (action) {
      if (code === 'Space' || code.startsWith('Arrow')) {
        event.preventDefault();
      }
      this.enqueue(action);
    }
  }

  onKeyUp(event) {
    this.held.delete(event.code);
  }

  mapCodeToAction(code) {
    for (const [action, keys] of Object.entries(KEY_BINDINGS)) {
      if (keys.includes(code)) return action;
    }
    return null;
  }

  enqueue(action) {
    this.queue.push(action);
  }

  consumeActions() {
    if (this.queue.length === 0) return [];
    const actions = this.queue.slice();
    this.queue.length = 0;
    return actions;
  }

  clear() {
    this.queue.length = 0;
  }

  destroy() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
  }
}
