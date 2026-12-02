/**
 * Data-driven level configuration for all 6 G0209: Boxing Timing arenas.
 */

import { CUE_TYPES } from './config.js';

export const LEVELS = [
  {
    id: 1,
    name: 'Gym Warm-Up',
    subtitle: 'Low-Hazard Timing Clinic',
    description: 'Learn block, counter, and dodge timing using large visual cues with no countdown pressure.',
    theme: 'gym',
    hasTimer: false,
    timeLimit: 0,
    tutorial: true,
    requireExactLane: false,
    useStamina: false,
    shiftingStage: false,
    spotlights: false,
    targetScore: 1000,
    starThresholds: [900, 1700, 2600],
    opponent: {
      name: 'COACH VANCE',
      title: 'Gym Mentor',
      hp: 80,
      scale: 1.0,
      skin: '#c98664',
      skinShade: '#a46444',
      hair: '#2a2f42',
      trunks: '#e85d3f',
      trunksTrim: '#ffd147',
      glove: '#ff784f',
      gloveCuff: '#291a19',
      boots: '#2d232a',
      headgear: '#3b82f6'
    },
    ai: {
      telegraphDuration: 1.25,
      perfectWindow: 0.24,
      goodWindow: 0.42,
      lateWindow: 0.56,
      attackDamage: 8,
      minDelay: 1.35,
      maxDelay: 1.95,
      comboChance: 0,
      maxComboLen: 1,
      feintChance: 0,
      allowedTypes: [CUE_TYPES.STANDARD]
    },
    palette: {
      skyTop: '#261b30',
      skyBottom: '#4b2a34',
      accent: '#ffd147',
      mat: '#2b3954',
      ropes: '#ff7043'
    }
  },
  {
    id: 2,
    name: 'Shifting Ring',
    subtitle: 'Hydraulic Deck & 75s Clock',
    description: 'The ring platform and ropes shift dynamically while a countdown clock ticks. Master block & counter timing!',
    theme: 'warehouse',
    hasTimer: true,
    timeLimit: 75,
    tutorial: false,
    requireExactLane: false,
    useStamina: false,
    shiftingStage: true,
    spotlights: false,
    targetScore: 1800,
    starThresholds: [1600, 2600, 3800],
    opponent: {
      name: 'MARCO "PISTON" CRUZ',
      title: 'Dockyard Striker',
      hp: 105,
      scale: 1.02,
      skin: '#cf8b66',
      skinShade: '#a66544',
      hair: '#141926',
      trunks: '#0ea5e9',
      trunksTrim: '#facc15',
      glove: '#38bdf8',
      gloveCuff: '#0f172a',
      boots: '#0f172a',
      headgear: null
    },
    ai: {
      telegraphDuration: 1.05,
      perfectWindow: 0.21,
      goodWindow: 0.36,
      lateWindow: 0.48,
      attackDamage: 10,
      minDelay: 1.1,
      maxDelay: 1.65,
      comboChance: 0.2,
      maxComboLen: 2,
      feintChance: 0,
      allowedTypes: [CUE_TYPES.STANDARD]
    },
    palette: {
      skyTop: '#10182b',
      skyBottom: '#1c2b48',
      accent: '#38bdf8',
      mat: '#22314d',
      ropes: '#38bdf8'
    }
  },
  {
    id: 3,
    name: 'Rhythm Sparring',
    subtitle: '2–3 Hit Combos & Feints',
    description: 'Stay in rhythm against 2–3 hit combo chains, and hold your guard when you see a purple FEINT cue!',
    theme: 'club',
    hasTimer: true,
    timeLimit: 80,
    tutorial: false,
    requireExactLane: false,
    useStamina: false,
    shiftingStage: false,
    spotlights: false,
    targetScore: 2600,
    starThresholds: [2400, 3800, 5200],
    opponent: {
      name: 'KORA "TEMPO" LIN',
      title: 'Rhythm Tactician',
      hp: 125,
      scale: 0.99,
      skin: '#e0a482',
      skinShade: '#b87d5c',
      hair: '#1f1636',
      trunks: '#a855f7',
      trunksTrim: '#f472b6',
      glove: '#c084fc',
      gloveCuff: '#2e1065',
      boots: '#2e1065',
      headgear: null
    },
    ai: {
      telegraphDuration: 0.9,
      perfectWindow: 0.19,
      goodWindow: 0.33,
      lateWindow: 0.44,
      attackDamage: 11,
      minDelay: 0.95,
      maxDelay: 1.5,
      comboChance: 0.65,
      maxComboLen: 3,
      feintChance: 0.25,
      allowedTypes: [CUE_TYPES.STANDARD, CUE_TYPES.FEINT]
    },
    palette: {
      skyTop: '#170d2e',
      skyBottom: '#34154a',
      accent: '#c084fc',
      mat: '#2b1b42',
      ropes: '#e879f9'
    }
  },
  {
    id: 4,
    name: 'Spotlight Showdown',
    subtitle: 'High/Low Guards & Arena Lights',
    description: 'Match HIGH [A/←] cyan cues and LOW [D/→] coral cues under sweeping arena spotlights and snapping ropes!',
    theme: 'spotlight',
    hasTimer: true,
    timeLimit: 85,
    tutorial: false,
    requireExactLane: true,
    useStamina: false,
    shiftingStage: true,
    spotlights: true,
    targetScore: 3400,
    starThresholds: [3000, 4800, 6500],
    opponent: {
      name: 'DANTE "PRISM" MERCER',
      title: 'Showtime Striker',
      hp: 145,
      scale: 1.03,
      skin: '#b87654',
      skinShade: '#8f5539',
      hair: '#141824',
      trunks: '#f43f5e',
      trunksTrim: '#fde047',
      glove: '#fb7185',
      gloveCuff: '#4c0519',
      boots: '#4c0519',
      headgear: null
    },
    ai: {
      telegraphDuration: 0.86,
      perfectWindow: 0.18,
      goodWindow: 0.31,
      lateWindow: 0.42,
      attackDamage: 12,
      minDelay: 0.9,
      maxDelay: 1.4,
      comboChance: 0.72,
      maxComboLen: 3,
      feintChance: 0.18,
      allowedTypes: [CUE_TYPES.HIGH, CUE_TYPES.LOW, CUE_TYPES.FEINT]
    },
    palette: {
      skyTop: '#0b1021',
      skyBottom: '#1d1c3d',
      accent: '#2ae8ff',
      mat: '#1d2642',
      ropes: '#ffd147'
    }
  },
  {
    id: 5,
    name: 'Regional Champion',
    subtitle: 'Title Bout • Stamina & Fast Combos',
    description: 'Face Regional Champion Viktor Hale! Watch your Focus bar — misses drain stamina while clean counters restore it.',
    theme: 'champion',
    hasTimer: true,
    timeLimit: 95,
    tutorial: false,
    requireExactLane: true,
    useStamina: true,
    shiftingStage: true,
    spotlights: true,
    bossPhases: true,
    targetScore: 4500,
    starThresholds: [4000, 6200, 8500],
    opponent: {
      name: 'VIKTOR "APEX" HALE',
      title: 'Regional Champion',
      hp: 185,
      scale: 1.07,
      skin: '#d99974',
      skinShade: '#ae6f4d',
      hair: '#111521',
      trunks: '#111827',
      trunksTrim: '#ffd147',
      glove: '#ffd147',
      gloveCuff: '#1f2937',
      boots: '#111827',
      headgear: null
    },
    ai: {
      telegraphDuration: 0.78,
      perfectWindow: 0.16,
      goodWindow: 0.28,
      lateWindow: 0.39,
      attackDamage: 13,
      minDelay: 0.8,
      maxDelay: 1.28,
      comboChance: 0.8,
      maxComboLen: 3,
      feintChance: 0.22,
      allowedTypes: [CUE_TYPES.HIGH, CUE_TYPES.LOW, CUE_TYPES.FEINT]
    },
    palette: {
      skyTop: '#160918',
      skyBottom: '#331227',
      accent: '#ffd147',
      mat: '#2b182d',
      ropes: '#ffd147'
    }
  }
];

export function getLevelById(levelId) {
  return LEVELS.find((lvl) => lvl.id === levelId) || LEVELS[0];
}
