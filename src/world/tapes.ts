/**
 * Tape definitions: audio URL, transcript (for subtitles), pickup position.
 * The MP3s are pre-baked by scripts/generate-audio.ts into public/audio/tapes/
 * and served at runtime from /audio/tapes/{id}.mp3.
 */
import type { PuzzleId, TapeId } from "../state/puzzleStore";

export interface TapeData {
  id: TapeId;
  audioUrl: string;
  /** Single-line transcript shown as subtitle while the tape plays. */
  transcript: string;
  /** Tape only appears after this puzzle is solved. Undefined = no gate. */
  requiredPuzzle?: PuzzleId;
  /** Tape only appears after this earlier tape has been collected. */
  requiredTape?: TapeId;
  /** Optional reaction line that fires after the tape's voice cue ends.
   *  Used for Joe's "wait... what? where is her body?" beat after tape-5. */
  followUp?: { audioUrl: string; transcript: string };
}

export const TAPES: Record<TapeId, TapeData> = {
  "tape-1": {
    id: "tape-1",
    audioUrl: "/audio/tapes/tape-1.mp3",
    transcript:
      "Hi… whoever's listening to this. My name is Mrs. Hollis. I think someone has been following me. I'm scared. I've hidden tapes around this apartment. Please find them. The first thing — try the medicine cabinet on the wall. The code is six characters. Eleven labs. One. One. L. A. B. S.",
  },
  "tape-2": {
    id: "tape-2",
    audioUrl: "/audio/tapes/tape-2.mp3",
    transcript:
      "You found this one. Good. There's another tape inside the closet. The lock is just three little letters. The last letter of the alphabet, then a vowel, then the fourth letter. Spell it out. Quickly.",
    requiredPuzzle: "medicine-cabinet",
    requiredTape: "tape-1",
  },
  "tape-3": {
    id: "tape-3",
    audioUrl: "/audio/tapes/tape-3.mp3",
    transcript:
      "I've lived in this building for almost twenty years. Just me and my Leroy, and after he passed, just me. There's a wooden chest in the bedroom. Leroy gave it to me. The combination is the year I was born.",
    requiredPuzzle: "closet",
    requiredTape: "tape-2",
  },
  "tape-4": {
    id: "tape-4",
    audioUrl: "/audio/tapes/tape-4.mp3",
    transcript:
      "I keep seeing colors in my dreams. Five of them, in a pattern. My Leroy loved watching the colors. He always loved that. He left them everywhere for me. Find them.",
    requiredPuzzle: "chest",
    requiredTape: "tape-3",
  },
  "tape-5": {
    id: "tape-5",
    audioUrl: "/audio/tapes/tape-5.mp3",
    transcript:
      "I was Mrs. Hollis. Before that I was Margaret. Before that I was Eleanor. I keep losing track. You shouldn't have come up here, Joe.",
    requiredPuzzle: "color-matcher",
    requiredTape: "tape-4",
  },
  "tape-6": {
    id: "tape-6",
    audioUrl: "/audio/tapes/tape-6.mp3",
    transcript:
      "I was Margaret once. I think. I've been so many people I can't remember. The combination is the address. You're almost out. I always tell them I'm sorry.",
    requiredTape: "tape-5",
  },
};
