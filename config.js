/**
 * G0209: Boxing Timing — Global Game Configuration & Constants
 * All timing values are tuned for Easy, fair, learnable gameplay.
 */

export const GAME_META = {
  id: 'G0209',
  title: 'G0209: Boxing Timing',
  genre: 'Sports',
  difficulty: 'Easy',
  description: 'Block and counter attacks using visual timing cues.'
};

export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 540;
export const FIXED_DT = 1 / 60;
export const MAX_FRAME_DELTA = 0.1;

export const STORAGE_KEY = 'g0209_boxing_timing_save_v1';

export const GRADES = {
  PERFECT: {
    id: 'PERFECT',
    label: 'PERFECT!',
    score: 250,
    color: '#ffd147',
    glow: 'rgba(255, 209, 71, 0.7)',
    counterMultiplier: 1.5,
    staminaGain: 16
  },
  GOOD: {
    id: 'GOOD',
    label: 'GOOD!',
    score: 140,
    color: '#38f29b',
    glow: 'rgba(56, 242, 155, 0.65)',
    counterMultiplier: 1.15,
    staminaGain: 10
  },
  LATE: {
    id: 'LATE',
    label: 'LATE',
    score: 65,
    color: '#2ae8ff',
    glow: 'rgba(42, 232, 255, 0.55)',
    counterMultiplier: 0.9,
    staminaGain: 4
  },
  MISS: {
    id: 'MISS',
    label: 'MISS',
    score: 0,
    color: '#ff4f6d',
    glow: 'rgba(255, 79, 109, 0.65)',
    counterMultiplier: 0,
    staminaGain: -18
  },
  DODGE: {
    id: 'DODGE',
    label: 'SLIP!',
    score: 110,
    color: '#9b8cff',
    glow: 'rgba(155, 140, 255, 0.65)',
    counterMultiplier: 1.0,
    staminaGain: 8
  },
  FEINT_BAITED: {
    id: 'FEINT_BAITED',
    label: 'FEINT BAITED!',
    score: 180,
    color: '#c6ff5e',
    glow: 'rgba(198, 255, 94, 0.7)',
    counterMultiplier: 1.1,
    staminaGain: 12
  }
};

export const COMBO_TIERS = [
  { minCombo: 0, mult: 1.0 },
  { minCombo: 3, mult: 1.5 },
  { minCombo: 6, mult: 2.0 },
  { minCombo: 10, mult: 2.5 },
  { minCombo: 15, mult: 3.0 }
];

export const CUE_TYPES = {
  STANDARD: 'standard',
  HIGH: 'high',
  LOW: 'low',
  FEINT: 'feint'
};

export const CUE_VISUALS = {
  standard: {
    color: '#ffd147',
    ringColor: '#fff2a6',
    shape: 'circle',
    label: 'BLOCK!'
  },
  high: {
    color: '#2ae8ff',
    ringColor: '#b5f7ff',
    shape: 'diamond',
    label: 'HIGH [A / ←]'
  },
  low: {
    color: '#ff6b4a',
    ringColor: '#ffc4b5',
    shape: 'chevron',
    label: 'LOW [D / →]'
  },
  feint: {
    color: '#c26dff',
    ringColor: '#f0d4ff',
    shape: 'dashed',
    label: 'FEINT - HOLD!'
  }
};

export const FIGHTER_DEFAULTS = {
  playerMaxHp: 100,
  playerMaxStamina: 100,
  staminaRegenPerSec: 12,
  staminaBlockMissCost: 22,
  staminaCounterMissCost: 14,
  blockDuration: 0.38,
  dodgeDuration: 0.36,
  counterAnimDuration: 0.32,
  hitStunDuration: 0.28,
  baseCounterDamage: 16
};

export const KEY_BINDINGS = {
  blockHigh: ['KeyA', 'ArrowLeft'],
  blockLow: ['KeyD', 'ArrowRight'],
  counter: ['Space', 'KeyW', 'ArrowUp'],
  dodge: ['KeyS', 'ArrowDown'],
  pause: ['Escape', 'KeyP'],
  restart: ['KeyR']
};
