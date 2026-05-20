import { create } from 'zustand';
import type { GameMode, GameSnapshot, HighScore, Settings } from '../game/types';
import { defaultSettings, storage } from '../utils/storage';

interface ArcadeState {
  mode: GameMode;
  snapshot: GameSnapshot;
  settings: Settings;
  showSettings: boolean;
  scores: HighScore[];
  unlockedLevel: number;
  dailySeed: string;
  runId: number;
  setMode(mode: GameMode): void;
  setSnapshot(snapshot: GameSnapshot): void;
  startGame(level?: number): void;
  backToMenu(): void;
  toggleSettings(force?: boolean): void;
  updateSettings(settings: Settings): void;
  addScore(score: number, level: number): void;
  unlock(level: number): void;
}

const scores = storage.scores();
const high = scores[0]?.score ?? 0;
const today = new Date().toISOString().slice(0, 10);

export const useArcadeStore = create<ArcadeState>((set, get) => ({
  mode: 'menu',
  snapshot: { score: 0, highScore: high, lives: 3, level: 1, mode: 'menu', pelletsLeft: 0, combo: 1, achievements: [] },
  settings: storage.settings(),
  showSettings: false,
  scores,
  unlockedLevel: storage.unlockedLevel(),
  dailySeed: today,
  runId: 0,
  setMode: (mode) => set((state) => ({ mode, snapshot: { ...state.snapshot, mode } })),
  setSnapshot: (snapshot) => set({ snapshot }),
  startGame: (level = 1) => set((state) => ({ runId: state.runId + 1, mode: 'playing', snapshot: { ...state.snapshot, level, mode: 'playing', score: 0, lives: 3 } })),
  backToMenu: () => set((state) => ({ mode: 'menu', snapshot: { ...state.snapshot, mode: 'menu' } })),
  toggleSettings: (force) => set((state) => ({ showSettings: typeof force === 'boolean' ? force : !state.showSettings })),
  updateSettings: (settings) => {
    storage.saveSettings(settings);
    set({ settings });
  },
  addScore: (score, level) => {
    const scores = storage.addScore({ name: 'YOU', score, level, date: new Date().toISOString() });
    set({ scores, snapshot: { ...get().snapshot, highScore: scores[0]?.score ?? score } });
  },
  unlock: (level) => {
    const next = Math.max(get().unlockedLevel, level);
    storage.setUnlockedLevel(next);
    set({ unlockedLevel: next });
  }
}));
