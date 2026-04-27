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

const TAPES = [
  {
    id: "tape-1",
    text:
      "Hi… whoever's listening to this. I'm Margaret. Please listen carefully. The medicine cabinet on the wall… I keep things hidden inside. The code is something I'd never forget. Eleven labs. One, one, l-a-b-s. Try the medicine cabinet.",
    stability: 0.32,
    similarity: 0.78,
    style: 0.35,
  },
  {
    id: "tape-2",
    text:
      "You found the second one. Good. Now… the closet by the dining table. I hide letters in there. The lock is only three letters. Z. E. D. Zed. Open the closet. Please.",
    stability: 0.32,
    similarity: 0.78,
    style: 0.35,
  },
  {
    id: "tape-3",
    text:
      "Leroy and I lived here forty years. He passed in '98. His name was the only password he ever used. L-E-R-O-Y. Try… try the diary. The little one. By the bedside.",
    stability: 0.3,
    similarity: 0.78,
    style: 0.35,
  },
  {
    id: "tape-4",
    text:
      "I keep dreaming of symbols on the wall. A moon. A key. An eye. A flame. A door. Always in that order. They're real. They're in my closet.",
    stability: 0.28,
    similarity: 0.78,
    style: 0.4,
  },
  {
    id: "tape-5",
    text:
      "Someone's been moving things while I sleep. I hide my letters under the third floorboard from the window. Read them. Please read them.",
    stability: 0.26,
    similarity: 0.78,
    style: 0.45,
  },
  {
    id: "tape-6",
    // "Real" Margaret — calm, lucid, cold. Different voice settings.
    text:
      "I was Margaret once. I think. I've been so many people I can't remember. The combination is the address. You're almost out. I always tell them I'm sorry.",
    stability: 0.55,
    similarity: 0.7,
    style: 0.1,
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

  console.log("\n=== Margaret tapes (Mora) ===");
  for (const t of TAPES) {
    await writeIfMissing(join(TAPES_DIR, `${t.id}.mp3`), () =>
      tts({
        voiceId: MARGARET_ID,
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
