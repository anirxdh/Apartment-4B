import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";
import { readPuzzleSave, writePuzzleSave } from "./persist";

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
  collectKey: () => void;
  setBodyVisible: (v: boolean) => void;
  resetAll: () => void;
}

// Rehydrate from localStorage if a save exists. Corrupted/missing data
// silently falls back to a fresh game state.
const saved = readPuzzleSave();
const initial = {
  collectedTapes: new Set<TapeId>((saved?.collectedTapes ?? []) as TapeId[]),
  solvedPuzzles: new Set<PuzzleId>((saved?.solvedPuzzles ?? []) as PuzzleId[]),
  hasFrontDoorKey: saved?.hasFrontDoorKey ?? false,
  bodyVisible: saved?.bodyVisible ?? true,
};

export const usePuzzleStore = create<PuzzleState>()(subscribeWithSelector((set) => ({
  ...initial,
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
      return { solvedPuzzles: next };
    }),
  // Key is now an item the player must physically pick up at Margaret's body
  // after tape-5 is collected. Solving every puzzle is no longer enough.
  collectKey: () => set({ hasFrontDoorKey: true }),
  setBodyVisible: (bodyVisible) => set({ bodyVisible }),
  resetAll: () =>
    set({
      collectedTapes: new Set(),
      solvedPuzzles: new Set(),
      hasFrontDoorKey: false,
      bodyVisible: true,
    }),
})));

// Persist on every relevant change. The selector returns plain arrays so
// the equality check is cheap.
usePuzzleStore.subscribe(
  (s) => ({
    collectedTapes: [...s.collectedTapes].sort(),
    solvedPuzzles: [...s.solvedPuzzles].sort(),
    hasFrontDoorKey: s.hasFrontDoorKey,
    bodyVisible: s.bodyVisible,
  }),
  (snap) => writePuzzleSave(snap),
  {
    equalityFn: (a, b) =>
      a.hasFrontDoorKey === b.hasFrontDoorKey &&
      a.bodyVisible === b.bodyVisible &&
      a.collectedTapes.length === b.collectedTapes.length &&
      a.solvedPuzzles.length === b.solvedPuzzles.length &&
      a.collectedTapes.every((t, i) => t === b.collectedTapes[i]) &&
      a.solvedPuzzles.every((p, i) => p === b.solvedPuzzles[i]),
  },
);
