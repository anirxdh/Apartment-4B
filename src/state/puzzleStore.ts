import { create } from "zustand";

export type TapeId = "tape-1" | "tape-2" | "tape-3" | "tape-4" | "tape-5" | "tape-6";
export type PuzzleId =
  | "medicine-cabinet"
  | "diary"
  | "wall-safe"
  | "floorboard"
  | "front-door";

interface PuzzleState {
  collectedTapes: Set<TapeId>;
  solvedPuzzles: Set<PuzzleId>;
  hasFrontDoorKey: boolean;
  bodyVisible: boolean;
  collectTape: (id: TapeId) => void;
  solvePuzzle: (id: PuzzleId) => void;
  setBodyVisible: (v: boolean) => void;
}

export const usePuzzleStore = create<PuzzleState>((set) => ({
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
      return {
        solvedPuzzles: next,
        hasFrontDoorKey: id === "front-door" ? true : s.hasFrontDoorKey,
      };
    }),
  setBodyVisible: (bodyVisible) => set({ bodyVisible }),
}));
