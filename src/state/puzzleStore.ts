import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type TapeId = "tape-1" | "tape-2" | "tape-3" | "tape-4" | "tape-5" | "tape-6";
export type PuzzleId =
  | "medicine-cabinet"
  | "closet"
  | "chest"
  | "color-matcher"
  | "front-door";

interface PuzzleState {
  collectedTapes: Set<TapeId>;
  solvedPuzzles: Set<PuzzleId>;
  hasFrontDoorKey: boolean;
  bodyVisible: boolean;
  collectTape: (id: TapeId) => void;
  solvePuzzle: (id: PuzzleId) => void;
  setBodyVisible: (v: boolean) => void;
  resetAll: () => void;
}

export const usePuzzleStore = create<PuzzleState>()(subscribeWithSelector((set) => ({
  collectedTapes: new Set(),
  solvedPuzzles: new Set(),
  hasFrontDoorKey: false,
  bodyVisible: true,
  collectTape: (id) =>
    set((s) => {
      const next = new Set(s.collectedTapes);
      next.add(id);
      const bodyVisible = next.has("tape-4") ? false : s.bodyVisible;
      return { collectedTapes: next, bodyVisible };
    }),
  solvePuzzle: (id) =>
    set((s) => {
      const next = new Set(s.solvedPuzzles);
      next.add(id);
      // Front door key requires ALL FOUR puzzles solved.
      const earnedKey =
        next.has("medicine-cabinet") &&
        next.has("closet") &&
        next.has("chest") &&
        next.has("color-matcher");
      return {
        solvedPuzzles: next,
        hasFrontDoorKey: earnedKey || s.hasFrontDoorKey,
      };
    }),
  setBodyVisible: (bodyVisible) => set({ bodyVisible }),
  resetAll: () =>
    set({
      collectedTapes: new Set(),
      solvedPuzzles: new Set(),
      hasFrontDoorKey: false,
      bodyVisible: true,
    }),
})));
