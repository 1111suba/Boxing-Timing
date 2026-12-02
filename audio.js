/**
 * Procedural WebAudio synthesizer for G0209: Boxing Timing.
 * Zero external audio assets; all SFX generated cleanly via oscillators & filtered noise.
 */

export class AudioEngine {
  constructor(saveManager) {
    this.save = saveManager;
    this.ctx = null;
    this.muted = saveManager ? saveManager.isMuted() : false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.save) this.save.setMuted(this.muted);
    return this.muted;
  }

  playTone(freq, endFreq, duration, type = 'sine', volume = 0.2, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playNoise(duration, filterFreq, volume = 0.2, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration + 0.02);
  }

  playBell() {
    this.playTone(980, 960, 0.7, 'triangle', 0.22, 0);
    this.playTone(1470, 1450, 0.55, 'sine', 0.14, 0);
    this.playTone(980, 960, 0.65, 'triangle', 0.18, 0.18);
  }

  playTelegraph(type) {
    if (type === 'feint') {
      this.playTone(540, 390, 0.14, 'triangle', 0.1);
    } else if (type === 'high') {
      this.playTone(620, 880, 0.12, 'sine', 0.11);
    } else if (type === 'low') {
      this.playTone(360, 260, 0.13, 'sine', 0.12);
    } else {
      this.playTone(480, 640, 0.12, 'sine', 0.1);
    }
  }

  playBlock(isPerfect) {
    this.playNoise(0.08, isPerfect ? 1800 : 1200, 0.22);
    this.playTone(isPerfect ? 720 : 480, isPerfect ? 1080 : 620, 0.14, 'triangle', 0.18);
  }

  playCounterHit() {
    this.playNoise(0.14, 900, 0.32);
    this.playTone(210, 62, 0.2, 'sawtooth', 0.26);
    this.playTone(660, 990, 0.16, 'triangle', 0.15, 0.03);
  }

  playPlayerHit() {
    this.playNoise(0.14, 420, 0.28);
    this.playTone(140, 48, 0.22, 'sawtooth', 0.24);
  }

  playDodge() {
    this.playNoise(0.1, 2200, 0.12);
    this.playTone(320, 520, 0.1, 'sine', 0.08);
  }

  playSwing() {
    this.playNoise(0.09, 1500, 0.12);
  }

  playFeint() {
    this.playTone(520, 780, 0.12, 'sine', 0.12);
  }

  playMiss() {
    this.playTone(240, 140, 0.16, 'sawtooth', 0.12);
  }

  playKO() {
    this.playNoise(0.28, 360, 0.34);
    this.playTone(170, 38, 0.42, 'sawtooth', 0.28);
    this.playBell();
  }

  playCrowdCheer() {
    this.playNoise(0.65, 950, 0.14);
    this.playNoise(0.55, 1650, 0.1, 0.12);
  }

  playVictoryFanfare() {
    this.playCrowdCheer();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this.playTone(freq, freq, 0.22, 'triangle', 0.16, idx * 0.11);
    });
  }

  playDefeatTone() {
    this.playTone(320, 220, 0.25, 'triangle', 0.14, 0);
    this.playTone(220, 140, 0.35, 'triangle', 0.14, 0.22);
  }

  playUiClick() {
    this.playTone(680, 880, 0.06, 'sine', 0.08);
  }
}
