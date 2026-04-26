import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type GamePhase =
  | "intro"
  | "wake"
  | "explore"
  | "hunt"
  | "jumpscare"
  | "loop";

interface GameState {
  phase: GamePhase;
  loopCount: number;
  paused: boolean;
  started: boolean;
  setPhase: (phase: GamePhase) => void;
  start: () => void;
  pause: () => void;
  resume: () => void;
  restart: () => void;
  incrementLoop: () => void;
}

export const useGameStore = create<GameState>()(
  subscribeWithSelector((set) => ({
    phase: "intro",
    loopCount: 0,
    paused: false,
    started: false,
    setPhase: (phase) => set({ phase }),
    start: () => set({ started: true, phase: "wake" }),
    pause: () => set({ paused: true }),
    resume: () => set({ paused: false }),
    restart: () =>
      set({
        phase: "wake",
        loopCount: 0,
        paused: false,
        started: true,
      }),
    incrementLoop: () =>
      set((s) => ({ loopCount: s.loopCount + 1, phase: "wake" })),
  })),
);
