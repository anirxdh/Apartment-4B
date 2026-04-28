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
      "Hi… whoever's listening to this. I'm Margaret. Please listen carefully. The medicine cabinet on the wall… I keep things hidden inside. The code is something I'd never forget. Eleven labs. One, one, l-a-b-s. Try the medicine cabinet.",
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
      "I keep seeing colors in my dreams. Five of them, in a pattern. My Leroy loved colors. He left them on the spice rack — the one above the counter. Five jars in a row, in his order. Match them on the panel by the door.",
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
    followUp: {
      audioUrl: "/audio/tapes/joe-reaction.mp3",
      transcript: "Wait... what? Where... where is her body?",
    },
  },
  "tape-6": {
    id: "tape-6",
    audioUrl: "/audio/tapes/tape-6.mp3",
    transcript:
      "I was Margaret once. I think. I've been so many people I can't remember. The combination is the address. You're almost out. I always tell them I'm sorry.",
    requiredTape: "tape-5",
  },
};
