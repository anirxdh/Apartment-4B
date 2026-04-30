import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { usePuzzleStore } from "./puzzleStore";
import { readGameSave, writeGameSave } from "./persist";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export type GamePhase =
  | "intro"
  | "wake"
  | "explore"
  | "hunt"
  | "jumpscare"
  | "loop";

export type SceneId = "apt3b" | "stairs" | "apt4b";

export interface ActiveInteraction {
  kind: "scene" | "tape" | "puzzle" | "ending" | "key";
  prompt: string;
  payload: string;
}

interface GameState {
  phase: GamePhase;
  loopCount: number;
  paused: boolean;
  started: boolean;
  lighterOn: boolean;
  moving: boolean;
  scene: SceneId;
  transitioning: boolean;
  activeInteraction: ActiveInteraction | null;
  openPuzzle: string | null;
  endingActive: boolean;
  /** "story" = key-in-door victory cinematic (outro → jumpscare → credits → landing).
   *  "death" = lighter ran out (jumpscare → landing). */
  endingMode: "story" | "death";
  coldOpenComplete: boolean;
  showEntryVideo: boolean;
  entryVideoComplete: boolean;
  /** 1.0 = full battery, 0.0 = dead. Drops continuously while in-game. */
  lighterBattery: number;
  setPhase: (phase: GamePhase) => void;
  start: () => void;
  pause: () => void;
  resume: () => void;
  restart: () => void;
  incrementLoop: () => void;
  toggleLighter: () => void;
  setLighter: (on: boolean) => void;
  setMoving: (v: boolean) => void;
  transitionTo: (target: SceneId) => Promise<void>;
  setActiveInteraction: (i: ActiveInteraction | null) => void;
  openPuzzleModal: (puzzleId: string | null) => void;
  triggerEnding: () => void;
  triggerDeath: () => void;
  completeColdOpen: () => void;
  startEntryVideo: () => void;
  completeEntryVideo: () => void;
  setLighterBattery: (n: number) => void;
  resetForLoop: () => void;
  goToLanding: () => void;
}

export const useGameStore = create<GameState>()(
  subscribeWithSelector((set) => ({
    phase: "intro",
    loopCount: readGameSave()?.loopCount ?? 0,
    paused: false,
    started: false,
    lighterOn: true,
    moving: false,
    scene: "apt3b",
    transitioning: false,
    activeInteraction: null,
    openPuzzle: null,
    endingActive: false,
    endingMode: "story",
    coldOpenComplete: false,
    showEntryVideo: false,
    entryVideoComplete: false,
    lighterBattery: 1.0,
    setPhase: (phase) => set({ phase }),
    start: () =>
      // Lighter starts OFF on the first run so the onboarding hint can teach
      // the F key. Subsequent loops (restart / incrementLoop) ignite it
      // automatically since the player has already learned.
      set({
        started: true,
        phase: "wake",
        lighterOn: false,
        scene: "apt3b",
      }),
    pause: () => set({ paused: true, moving: false }),
    resume: () => set({ paused: false }),
    restart: () => {
      // Full reset to wake-on-couch state. Puzzles + tapes wiped.
      // Bumping loopCount triggers the camera-reset effect in Player.
      const cur = useGameStore.getState();
      set({
        phase: "wake",
        loopCount: cur.loopCount + 1,
        paused: false,
        started: true,
        lighterOn: true,
        moving: false,
        scene: "apt3b",
        activeInteraction: null,
        openPuzzle: null,
        endingActive: false,
        coldOpenComplete: true,
        showEntryVideo: false,
        entryVideoComplete: false,
        lighterBattery: 1.0,
      });
      // Reset puzzle/tape progress synchronously so the new run starts clean
      // before any subscriber sees the new game state.
      usePuzzleStore.getState().resetAll();
    },
    incrementLoop: () =>
      set((s) => ({
        loopCount: s.loopCount + 1,
        phase: "wake",
        lighterOn: true,
      })),
    toggleLighter: () => set((s) => ({ lighterOn: !s.lighterOn })),
    setLighter: (lighterOn) => set({ lighterOn }),
    setMoving: (moving) => set({ moving }),
    transitionTo: async (target) => {
      const cur = useGameStore.getState();
      if (cur.transitioning || cur.scene === target) return;
      set({ transitioning: true, activeInteraction: null, moving: false });
      await wait(700);
      set({ scene: target });
      await wait(500);
      set({ transitioning: false });
    },
    setActiveInteraction: (activeInteraction) => set({ activeInteraction }),
    openPuzzleModal: (puzzleId: string | null) => set({ openPuzzle: puzzleId }),
    triggerEnding: () =>
      // Force-clear any blocking overlays so the ending always renders cleanly,
      // even if the player triggered it from inside a puzzle modal or while paused.
      set({
        endingActive: true,
        endingMode: "story",
        activeInteraction: null,
        openPuzzle: null,
        paused: false,
      }),
    triggerDeath: () =>
      // Lighter ran out — short cinematic (jumpscare only), straight to landing.
      set({
        endingActive: true,
        endingMode: "death",
        activeInteraction: null,
        openPuzzle: null,
        paused: false,
      }),
    completeColdOpen: () => set({ coldOpenComplete: true }),
    startEntryVideo: () => set({ showEntryVideo: true }),
    completeEntryVideo: () =>
      set({ showEntryVideo: false, entryVideoComplete: true }),
    setLighterBattery: (lighterBattery) =>
      set({ lighterBattery: Math.max(0, Math.min(1, lighterBattery)) }),
    resetForLoop: () =>
      set({
        endingActive: false,
        scene: "apt3b",
        activeInteraction: null,
        openPuzzle: null,
      }),
    goToLanding: () => {
      set({
        started: false,
        endingActive: false,
        phase: "intro",
        scene: "apt3b",
        activeInteraction: null,
        openPuzzle: null,
        moving: false,
        paused: false,
        coldOpenComplete: false,
        showEntryVideo: false,
        entryVideoComplete: false,
        lighterBattery: 1.0,
      });
      usePuzzleStore.getState().resetAll();
    },
  })),
);

// Persist loopCount across tab reloads so the time-loop counter survives
// accidental refreshes. Only loopCount is saved here — everything else
// is per-session state and should reset on reload.
useGameStore.subscribe(
  (s) => s.loopCount,
  (loopCount) => writeGameSave({ loopCount }),
);
