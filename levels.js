/**
 * Data-driven level configuration for all 5 G0209: Boxing Timing arenas.
 */
(function (G) {
  'use strict';

  const CUE_TYPES = G.CUE_TYPES;

  G.LEVELS = [
    {
      id: 1,
      name: 'Gym Warm-Up',
      subtitle: 'Easy Practice • No Timer',
      description: 'Slow punches and big timing rings. Take your time to learn Block and Counter!',
      theme: 'gym',
      bgImage: 'assets/backgrounds/level1-gym.jpg',
      hasTimer: false,
      timeLimit: 0,
      tutorial: true,
      requireExactLane: false,
      useStamina: false,
      shiftingStage: false,
      spotlights: false,
      targetScore: 900,
      starThresholds: [800, 1500, 2400],
      opponent: {
        name: 'COACH VANCE',
        title: 'Gym Mentor',
        hp: 75,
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
        telegraphDuration: 1.35,
        perfectWindow: 0.28,
        goodWindow: 0.48,
        lateWindow: 0.64,
        attackDamage: 7,
        minDelay: 1.4,
        maxDelay: 2.0,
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
      subtitle: 'Moving Ring • 1 Min Timer',
      description: 'The ring moves gently while the 1-minute clock counts down. Block and counter to win!',
      theme: 'warehouse',
      bgImage: 'assets/backgrounds/level2-warehouse.jpg',
      hasTimer: true,
      timeLimit: 60,
      tutorial: false,
      requireExactLane: false,
      useStamina: false,
      shiftingStage: true,
      spotlights: false,
      targetScore: 1400,
      starThresholds: [1400, 2400, 3500],
      opponent: {
        name: 'MARCO "PISTON" CRUZ',
        title: 'Dockyard Striker',
        hp: 95,
        scale: 1.02,
        skin: '#cf8b66',
        skinShade: '#a66544',
        hair: '#141926',
        trunks: '#0ea5e9',
        trunksTrim: '#facc15',
        glove: '#38bdf8',
        gloveCuff: '#0f172a',
        boots: '#0f172a',
        headgear: null,
        accessory: 'mohawk'
      },
      ai: {
        telegraphDuration: 1.15,
        perfectWindow: 0.24,
        goodWindow: 0.42,
        lateWindow: 0.56,
        attackDamage: 9,
        minDelay: 1.15,
        maxDelay: 1.7,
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
      subtitle: '2–3 Hit Combos • Fake Punches',
      description: 'Block 2 or 3 punches in a row. When you see purple WAIT!, do not block!',
      theme: 'club',
      bgImage: 'assets/backgrounds/level3-club.jpg',
      hasTimer: true,
      timeLimit: 60,
      tutorial: false,
      requireExactLane: false,
      useStamina: false,
      shiftingStage: false,
      spotlights: false,
      targetScore: 1800,
      starThresholds: [2100, 3400, 4800],
      opponent: {
        name: 'KORA "TEMPO" LIN',
        title: 'Rhythm Tactician',
        hp: 115,
        scale: 0.99,
        skin: '#e0a482',
        skinShade: '#b87d5c',
        hair: '#1f1636',
        trunks: '#a855f7',
        trunksTrim: '#f472b6',
        glove: '#c084fc',
        gloveCuff: '#2e1065',
        boots: '#2e1065',
        headgear: null,
        accessory: 'visor'
      },
      ai: {
        telegraphDuration: 1.0,
        perfectWindow: 0.22,
        goodWindow: 0.38,
        lateWindow: 0.5,
        attackDamage: 10,
        minDelay: 1.0,
        maxDelay: 1.55,
        comboChance: 0.6,
        maxComboLen: 3,
        feintChance: 0.22,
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
      subtitle: 'High (A) & Low (D) Blocks',
      description: 'Blue HIGH ▲ = press A or click HIGH. Orange LOW ▼ = press D or click LOW!',
      theme: 'spotlight',
      bgImage: 'assets/backgrounds/level4-spotlight.jpg',
      hasTimer: true,
      timeLimit: 60,
      tutorial: false,
      requireExactLane: true,
      useStamina: false,
      shiftingStage: true,
      spotlights: true,
      targetScore: 2200,
      starThresholds: [2700, 4400, 6000],
      opponent: {
        name: 'DANTE "PRISM" MERCER',
        title: 'Showtime Striker',
        hp: 135,
        scale: 1.03,
        skin: '#b87654',
        skinShade: '#8f5539',
        hair: '#141824',
        trunks: '#f43f5e',
        trunksTrim: '#fde047',
        glove: '#fb7185',
        gloveCuff: '#4c0519',
        boots: '#4c0519',
        headgear: null,
        accessory: 'pompadour'
      },
      ai: {
        telegraphDuration: 0.72,
        punchDuration: 0.21,
        comboGap: 0.16,
        perfectWindow: 0.19,
        goodWindow: 0.33,
        lateWindow: 0.44,
        attackDamage: 11,
        minDelay: 0.65,
        maxDelay: 1.05,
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
      subtitle: 'Final Boss • Watch Green Focus Bar',
      description: 'Beat Champion Viktor Hale! Good blocks keep your green Focus bar full.',
      theme: 'champion',
      bgImage: 'assets/backgrounds/level5-champion.jpg',
      hasTimer: true,
      timeLimit: 60,
      tutorial: false,
      requireExactLane: true,
      useStamina: true,
      shiftingStage: true,
      spotlights: true,
      bossPhases: true,
      targetScore: 2800,
      starThresholds: [2800, 4600, 6500],
      opponent: {
        name: 'VIKTOR "APEX" HALE',
        title: 'Regional Champion',
        hp: 150,
        scale: 1.07,
        skin: '#d99974',
        skinShade: '#ae6f4d',
        hair: '#111521',
        trunks: '#111827',
        trunksTrim: '#ffd147',
        glove: '#ffd147',
        gloveCuff: '#1f2937',
        boots: '#111827',
        headgear: null,
        accessory: 'crown'
      },
      ai: {
        telegraphDuration: 0.62,
        punchDuration: 0.18,
        comboGap: 0.12,
        perfectWindow: 0.18,
        goodWindow: 0.31,
        lateWindow: 0.41,
        attackDamage: 12,
        minDelay: 0.5,
        maxDelay: 0.88,
        comboChance: 0.82,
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

  G.getLevelById = function (levelId) {
    return G.LEVELS.find(function (lvl) { return lvl.id === levelId; }) || G.LEVELS[0];
  };
})(window.G0209 = window.G0209 || {});
