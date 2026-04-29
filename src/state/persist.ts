/**
 * Tiny localStorage adapter for zustand stores. Saves only the keys we
 * care about (game progress) and rehydrates them on next page load so
 * a refresh / accidental tab close doesn't lose collected tapes,
 * solved puzzles, or loop count.
 *
 * Why not zustand/middleware/persist? We use Set<T> in puzzleStore which
 * does not survive structuredClone via the default persist middleware
 * cleanly — we'd have to write a custom serializer anyway, and at that
 * point it's lighter to do it by hand. Persistence is split into two
 * keys (puzzle + game) to avoid coupling stores together.
 */

const PUZZLE_KEY = "apt4b:puzzle:v1";
const GAME_KEY = "apt4b:game:v1";

export interface PuzzleSave {
  collectedTapes: string[];
  solvedPuzzles: string[];
  hasFrontDoorKey: boolean;
  bodyVisible: boolean;
}

export interface GameSave {
  loopCount: number;
}

function safeRead<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage unavailable (private mode, full disk) — silently skip.
  }
}

export function readPuzzleSave(): PuzzleSave | null {
  const v = safeRead<PuzzleSave>(PUZZLE_KEY);
  if (!v || !Array.isArray(v.collectedTapes) || !Array.isArray(v.solvedPuzzles)) {
    return null;
  }
  return v;
}
export function writePuzzleSave(save: PuzzleSave): void {
  safeWrite(PUZZLE_KEY, save);
}

export function readGameSave(): GameSave | null {
  const v = safeRead<GameSave>(GAME_KEY);
  if (!v || typeof v.loopCount !== "number") return null;
  return v;
}
export function writeGameSave(save: GameSave): void {
  safeWrite(GAME_KEY, save);
}

export function clearAllSaves(): void {
  try {
    window.localStorage.removeItem(PUZZLE_KEY);
    window.localStorage.removeItem(GAME_KEY);
  } catch {
    /* noop */
  }
}
