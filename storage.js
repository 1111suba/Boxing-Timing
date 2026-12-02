/**
 * Safe localStorage persistence for progress, scores, star ratings, and audio mute state.
 */

import { STORAGE_KEY } from './config.js';

function createDefaultSave() {
  return {
    unlockedLevel: 1,
    muted: false,
    tutorialDismissed: false,
    levels: {
      1: { bestScore: 0, stars: 0, cleared: false },
      2: { bestScore: 0, stars: 0, cleared: false },
      3: { bestScore: 0, stars: 0, cleared: false },
      4: { bestScore: 0, stars: 0, cleared: false },
      5: { bestScore: 0, stars: 0, cleared: false }
    }
  };
}

export class SaveManager {
  constructor() {
    this.data = this.load();
  }

  load() {
    const fallback = createDefaultSave();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return fallback;

      const merged = {
        unlockedLevel: Math.max(1, Math.min(5, Number(parsed.unlockedLevel) || 1)),
        muted: Boolean(parsed.muted),
        tutorialDismissed: Boolean(parsed.tutorialDismissed),
        levels: { ...fallback.levels }
      };

      if (parsed.levels && typeof parsed.levels === 'object') {
        for (let id = 1; id <= 5; id += 1) {
          const entry = parsed.levels[id];
          if (entry && typeof entry === 'object') {
            merged.levels[id] = {
              bestScore: Math.max(0, Number(entry.bestScore) || 0),
              stars: Math.max(0, Math.min(3, Number(entry.stars) || 0)),
              cleared: Boolean(entry.cleared)
            };
          }
        }
      }

      return merged;
    } catch (_err) {
      return fallback;
    }
  }

  save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      return true;
    } catch (_err) {
      return false;
    }
  }

  recordLevelWin(levelId, score, stars, totalLevels = 5) {
    const entry = this.data.levels[levelId] || { bestScore: 0, stars: 0, cleared: false };
    entry.cleared = true;
    entry.bestScore = Math.max(entry.bestScore, Math.floor(score));
    entry.stars = Math.max(entry.stars, Math.max(1, Math.min(3, stars)));
    this.data.levels[levelId] = entry;

    if (levelId >= this.data.unlockedLevel && levelId < totalLevels) {
      this.data.unlockedLevel = levelId + 1;
    }
    this.save();
  }

  isUnlocked(levelId) {
    return levelId <= this.data.unlockedLevel;
  }

  getLevelRecord(levelId) {
    return this.data.levels[levelId] || { bestScore: 0, stars: 0, cleared: false };
  }

  setMuted(muted) {
    this.data.muted = Boolean(muted);
    this.save();
  }

  isMuted() {
    return this.data.muted;
  }

  getTotalStars() {
    let total = 0;
    for (let id = 1; id <= 5; id += 1) {
      total += this.getLevelRecord(id).stars;
    }
    return total;
  }
}
