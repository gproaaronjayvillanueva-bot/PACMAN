import type { HighScore, Settings } from '../game/types';

const SCORE_KEY = 'neon-waka.highScores';
const SETTINGS_KEY = 'neon-waka.settings';
const UNLOCK_KEY = 'neon-waka.unlockedLevel';

export const defaultSettings: Settings = { muted: false, volume: 0.55, reducedMotion: false };

function readJson<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const storage = {
  scores(): HighScore[] {
    return readJson<HighScore[]>(SCORE_KEY, []);
  },
  addScore(score: HighScore) {
    const scores = [...this.scores(), score].sort((a, b) => b.score - a.score).slice(0, 10);
    localStorage.setItem(SCORE_KEY, JSON.stringify(scores));
    return scores;
  },
  settings(): Settings {
    return { ...defaultSettings, ...readJson<Partial<Settings>>(SETTINGS_KEY, {}) };
  },
  saveSettings(settings: Settings) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  },
  unlockedLevel() {
    return Number(localStorage.getItem(UNLOCK_KEY) || 1);
  },
  setUnlockedLevel(level: number) {
    localStorage.setItem(UNLOCK_KEY, String(level));
  }
};
