import { create } from "zustand";

export const TOTAL_SHOTS = 5;

export const useGameStore = create((set, get) => ({
  playerName: "",
  team: null,
  opponent: null,
  currentShot: 0,
  score: 0,
  streak: 0,
  bestStreak: 0,
  results: [], // 'GOAL' | 'SAVE' | 'MISS'
  phase: "idle", // idle | aiming | powering | shooting | result | done
  aim: { x: 0, y: 0 }, // normalized aim coord on goal plane, x in [-1,1], y in [0,1]
  power: 0,
  lastOutcome: null, // { outcome, keeperDir, aim, power }
  muted: false,

  setPlayerName: (name) => set({ playerName: name }),
  setTeam: (team, opponent) => set({ team, opponent }),
  toggleMute: () => set((s) => ({ muted: !s.muted })),

  startGame: () =>
    set({
      currentShot: 0,
      score: 0,
      streak: 0,
      bestStreak: 0,
      results: [],
      phase: "aiming",
      aim: { x: 0, y: 0.4 },
      power: 0,
      lastOutcome: null,
    }),

  setAim: (aim) => set({ aim }),
  setPhase: (phase) => set({ phase }),
  setPower: (power) => set({ power }),

  recordResult: (outcome, details) =>
    set((s) => {
      const newScore = s.score + (outcome === "GOAL" ? 1 : 0);
      const newStreak = outcome === "GOAL" ? s.streak + 1 : 0;
      const bestStreak = Math.max(s.bestStreak, newStreak);
      const results = [...s.results, outcome];
      const currentShot = s.currentShot + 1;
      const done = currentShot >= TOTAL_SHOTS;
      return {
        score: newScore,
        streak: newStreak,
        bestStreak,
        results,
        currentShot,
        phase: done ? "done" : "result",
        lastOutcome: { outcome, ...details },
      };
    }),

  nextShot: () =>
    set((s) => ({
      phase: s.currentShot >= TOTAL_SHOTS ? "done" : "aiming",
      aim: { x: 0, y: 0.4 },
      power: 0,
      lastOutcome: null,
    })),

  reset: () =>
    set({
      currentShot: 0,
      score: 0,
      streak: 0,
      bestStreak: 0,
      results: [],
      phase: "idle",
      aim: { x: 0, y: 0.4 },
      power: 0,
      lastOutcome: null,
    }),
}));
