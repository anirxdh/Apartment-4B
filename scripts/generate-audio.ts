/**
 * Bake all permanent ElevenLabs audio assets to public/audio/ as MP3s.
 *
 * Run: npm run bake-audio
 *
 * - 6 Margaret tape recordings (Mora voice, scared register for tapes 1–5,
 *   "real" register for tape 6)
 * - 4 cold-open narrator monologue lines
 * - Margaret's Theme via Music API (~30s loopable)
 * - Signature SFX: scream stinger, lighter flick, door slam, tape hiss
 *
 * Skips any file that already exists, so re-runs only fill the gaps.
 * Idempotent + cheap to retry.
 */
import "dotenv/config";
import { mkdir, writeFile, access } from "node:fs/promises";
import { join } from "node:path";

const API_KEY = process.env.ELEVENLABS_API_KEY!;
const MARGARET_ID = process.env.ELEVENLABS_MARGARET_VOICE_ID!;
const NARRATOR_ID = process.env.ELEVENLABS_NARRATOR_VOICE_ID!;

if (!API_KEY || !MARGARET_ID || !NARRATOR_ID) {
  console.error(
    "Missing env vars. Need ELEVENLABS_API_KEY, ELEVENLABS_MARGARET_VOICE_ID, ELEVENLABS_NARRATOR_VOICE_ID",
  );
  process.exit(1);
}

const OUT_DIR = "public/audio";
const TAPES_DIR = join(OUT_DIR, "tapes");
const NARRATOR_DIR = join(OUT_DIR, "narrator");
const MUSIC_DIR = join(OUT_DIR, "music");
const SFX_DIR = join(OUT_DIR, "sfx");

interface TTSOpts {
  voiceId: string;
  text: string;
  /** 0..1 — lower = more emotional, higher = more consistent */
  stability: number;
  /** 0..1 */
  similarity: number;
  /** 0..1 */
  style: number;
}

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

async function tts(opts: TTSOpts): Promise<Buffer> {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${opts.voiceId}?output_format=mp3_44100_128`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "xi-api-key": API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: opts.text,
      model_id: "eleven_multilingual_v2",
      voice_settings: {
        stability: opts.stability,
        similarity_boost: opts.similarity,
        style: opts.style,
        use_speaker_boost: true,
      },
    }),
  });
  if (!res.ok) {
    throw new Error(`TTS ${res.status}: ${await res.text()}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

async function sfx(text: string, durationSeconds = 3): Promise<Buffer> {
  const res = await fetch("https://api.elevenlabs.io/v1/sound-generation", {
    method: "POST",
    headers: {
      "xi-api-key": API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      duration_seconds: durationSeconds,
      prompt_influence: 0.4,
    }),
  });
  if (!res.ok) {
    throw new Error(`SFX ${res.status}: ${await res.text()}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

async function music(prompt: string, durationMs = 30_000): Promise<Buffer> {
  const res = await fetch("https://api.elevenlabs.io/v1/music", {
    method: "POST",
    headers: {
      "xi-api-key": API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      music_length_ms: durationMs,
    }),
  });
  if (!res.ok) {
    throw new Error(`Music ${res.status}: ${await res.text()}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

async function writeIfMissing(
  outPath: string,
  generator: () => Promise<Buffer>,
): Promise<void> {
  const label = outPath.replace(/^public\/audio\//, "");
  if (await exists(outPath)) {
    console.log(`  SKIP  ${label}  (already exists)`);
    return;
  }
  process.stdout.write(`  BAKE  ${label}  ...`);
  try {
    const buf = await generator();
    await writeFile(outPath, buf);
    console.log(` ✓ ${(buf.length / 1024).toFixed(1)} KB`);
  } catch (e) {
    console.log(` ✗ ${(e as Error).message}`);
  }
}

/* ============================================================ */
/* Tape scripts (written for the ear — fragments + ellipses)    */
/* ============================================================ */

const JOE_VOICE_ID = "wcIrsZmi758yTtAxuW4l";

const TAPES = [
  {
    id: "tape-1",
    // Scared, very obvious clue. Self-introduces as Mrs. Hollis (matches the
    // mailbox, the body, the in-game subtitle).
    text:
      "Hi… whoever's listening to this. My name is Mrs. Hollis. I think someone has been following me. I'm scared. I've hidden tapes around this apartment. Please find them. The first thing — try the medicine cabinet on the wall. The code is six characters. Eleven labs. One. One. L. A. B. S.",
    stability: 0.32,
    similarity: 0.78,
    style: 0.4,
  },
  {
    id: "tape-2",
    // Three-letter hint, less obvious
    text:
      "You found this one. Good. There's another tape inside the closet. The lock is just three little letters. The last letter of the alphabet, then a vowel, then the fourth letter. Spell it out. Quickly.",
    stability: 0.3,
    similarity: 0.78,
    style: 0.4,
  },
  {
    id: "tape-3",
    // Lived here twenty years, points to the chest in the bedroom. The year
    // is intentionally NOT spoken — the player must find the calendar on
    // the bedroom wall and read the year off it themselves.
    text:
      "I've lived in this building for almost twenty years. Just me and my Leroy, and after he passed, just me. There's a wooden chest in the bedroom. Leroy gave it to me. The combination is the year I was born.",
    stability: 0.3,
    similarity: 0.78,
    style: 0.4,
  },
  {
    id: "tape-4",
    // Cryptic — no instructions about the spice rack or the panel. Player
    // has to put it together themselves.
    text:
      "I keep seeing colors in my dreams. Five of them, in a pattern. My Leroy loved watching the colors. He always loved that. He left them everywhere for me. Find them.",
    stability: 0.28,
    similarity: 0.78,
    style: 0.45,
  },
  {
    id: "tape-5",
    // Multi-identity reveal — short. The key location is no longer spoken;
    // the player has to put two and two together when they see the key.
    text:
      "I was Mrs. Hollis. Before that I was Margaret. Before that I was Eleanor. I keep losing track. You shouldn't have come up here, Joe.",
    stability: 0.45,
    similarity: 0.75,
    style: 0.2,
  },
  {
    id: "joe-reaction",
    // Joe's reaction line — fires after tape-5 finishes, when the key spawns.
    text: "Wait... what? Where... where is her body?",
    stability: 0.4,
    similarity: 0.78,
    style: 0.45,
    voiceId: JOE_VOICE_ID,
  },
  {
    // Plays during the loop ending — the lady's reveal laugh
    id: "lady-ending",
    text:
      "JOE. You are never leaving this place. *(soft laugh)* Never. *(laughs harder)*",
    stability: 0.42,
    similarity: 0.72,
    style: 0.55,
  },
  {
    // Joe's confused dialogue when he wakes back on the couch in the loop
    id: "joe-ending",
    text:
      "What? Where am I? Am I back in my room? It's the same time… two AM. Just like before. Did I… go back in time?",
    stability: 0.4,
    similarity: 0.78,
    style: 0.35,
    voiceId: JOE_VOICE_ID,
  },
];

const NARRATOR_LINES = [
  { id: "panel-1", text: "I had too much to drink tonight." },
  { id: "panel-2", text: "I left my phone at the bar. I'll get it tomorrow." },
  { id: "panel-3", text: "I came home, fell on the couch." },
  { id: "panel-4", text: "I don't remember falling asleep." },
];

const SFX_LIST = [
  {
    id: "scream",
    text: "An old woman screaming in raw, unfiltered terror. Blood curdling. Single sustained scream.",
    duration: 3,
  },
  {
    id: "lighter-flick",
    text: "A brass Zippo lighter being flicked open with a sharp metallic click and igniting with a soft hiss.",
    duration: 1,
  },
  {
    id: "door-slam",
    text: "A heavy wooden apartment door slamming shut hard, with a deadbolt clicking into place a moment later.",
    duration: 2,
  },
  {
    id: "tape-hiss",
    text: "An old cassette tape recorder gentle static hiss, looping, no music, intimate and close.",
    duration: 4,
  },
  {
    id: "humming",
    text: "An old woman humming a slow, eerie wordless lullaby in a distant room. Soft. Unsettling.",
    duration: 6,
  },
];

const MARGARETS_THEME_PROMPT =
  "A slow distorted music-box lullaby in a minor key. Detuned celesta. Sparse, haunting, melancholic. Single melody line over a low rumbling drone. Tape-warble pitch wobble. Not orchestral, not modern — feels like an antique recording bleeding through static. 30 seconds, loopable.";

/* ============================================================ */
/* Run                                                            */
/* ============================================================ */

async function main() {
  await mkdir(TAPES_DIR, { recursive: true });
  await mkdir(NARRATOR_DIR, { recursive: true });
  await mkdir(MUSIC_DIR, { recursive: true });
  await mkdir(SFX_DIR, { recursive: true });

  console.log("\n=== Mrs. Hollis tapes + ending lines ===");
  for (const t of TAPES) {
    // Per-line voice override; defaults to Mora (Mrs. Hollis) otherwise.
    const voiceId = (t as { voiceId?: string }).voiceId ?? MARGARET_ID;
    await writeIfMissing(join(TAPES_DIR, `${t.id}.mp3`), () =>
      tts({
        voiceId,
        text: t.text,
        stability: t.stability,
        similarity: t.similarity,
        style: t.style,
      }),
    );
  }

  console.log("\n=== Narrator (cold-open) ===");
  for (const n of NARRATOR_LINES) {
    await writeIfMissing(join(NARRATOR_DIR, `${n.id}.mp3`), () =>
      tts({
        voiceId: NARRATOR_ID,
        text: n.text,
        stability: 0.45,
        similarity: 0.75,
        style: 0.2,
      }),
    );
  }

  console.log("\n=== Margaret's Theme (Music API) ===");
  await writeIfMissing(join(MUSIC_DIR, "margaret-theme.mp3"), () =>
    music(MARGARETS_THEME_PROMPT, 30_000),
  );

  console.log("\n=== Signature SFX ===");
  for (const s of SFX_LIST) {
    await writeIfMissing(join(SFX_DIR, `${s.id}.mp3`), () =>
      sfx(s.text, s.duration),
    );
  }

  console.log("\nAll done. Assets ready in public/audio/\n");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
