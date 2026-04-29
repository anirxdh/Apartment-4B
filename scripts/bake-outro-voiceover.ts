/**
 * Bake the 6-panel "final outro" voice-overs into src/final-outro/.
 *
 *   1.mp3  narrator — "Joe woke on the couch..."
 *   2.mp3  narrator — "The same time he had heard the scream..."
 *   3.mp3  narrator — "For a moment he thought it had all been a nightmare."
 *   4.mp3  SFX      — copied from public/audio/sfx/scream.mp3
 *   5.mp3  narrator — "He was not alone."
 *   6.mp3  ghost    — copied from public/audio/tapes/lady-ending.mp3
 *
 * Run: npm run bake-outro
 */
import "dotenv/config";
import { copyFile, access, writeFile } from "node:fs/promises";
import { join } from "node:path";

const API_KEY = process.env.ELEVENLABS_API_KEY!;
const NARRATOR_ID = process.env.ELEVENLABS_NARRATOR_VOICE_ID!;
const MARGARET_ID = process.env.ELEVENLABS_MARGARET_VOICE_ID!;

if (!API_KEY || !NARRATOR_ID || !MARGARET_ID) {
  console.error(
    "Missing env: need ELEVENLABS_API_KEY + ELEVENLABS_NARRATOR_VOICE_ID + ELEVENLABS_MARGARET_VOICE_ID",
  );
  process.exit(1);
}

const OUT_DIR = "src/final-outro";
const SCREAM_SRC = "public/audio/sfx/scream.mp3";

interface Item {
  filename: string;
  text?: string;
  voiceId?: string;
  copyFrom?: string;
}

const ITEMS: Item[] = [
  {
    filename: "1.mp3",
    voiceId: NARRATOR_ID,
    text: "Joe was puzzled to find himself back on his couch. He noticed the clock was two AM again,",
  },
  {
    filename: "2.mp3",
    voiceId: NARRATOR_ID,
    text: "the same time he had heard the scream last time.",
  },
  {
    filename: "3.mp3",
    voiceId: NARRATOR_ID,
    text: "For a moment, he thought it had all been a nightmare — then the sound came again.",
  },
  {
    filename: "4.mp3",
    copyFrom: SCREAM_SRC,
  },
  {
    filename: "5.mp3",
    voiceId: NARRATOR_ID,
    text: "He started panicking again. Looks like he was not alone.",
  },
  {
    filename: "6.mp3",
    voiceId: MARGARET_ID,
    text: "JOE. You are never leaving this place. Never!",
  },
];

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

async function tts(voiceId: string, text: string): Promise<Buffer> {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "xi-api-key": API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      model_id: "eleven_multilingual_v2",
      voice_settings: {
        stability: 0.42,
        similarity_boost: 0.78,
        style: 0.35,
        use_speaker_boost: true,
      },
    }),
  });
  if (!res.ok) throw new Error(`TTS ${res.status}: ${await res.text()}`);
  return Buffer.from(await res.arrayBuffer());
}

async function main() {
  console.log("\nBaking final-outro voice-overs into src/final-outro/\n");
  for (const it of ITEMS) {
    const out = join(OUT_DIR, it.filename);
    if (await exists(out)) {
      console.log(`  SKIP  ${it.filename}  (already exists)`);
      continue;
    }
    process.stdout.write(`  BAKE  ${it.filename}  ...`);
    try {
      if (it.copyFrom) {
        await copyFile(it.copyFrom, out);
        console.log(` ✓ copied`);
      } else if (it.text && it.voiceId) {
        const buf = await tts(it.voiceId, it.text);
        await writeFile(out, buf);
        console.log(` ✓ ${(buf.length / 1024).toFixed(1)} KB`);
      }
    } catch (e) {
      console.log(` ✗ ${(e as Error).message}`);
    }
  }
  console.log("\nAll final-outro assets ready in src/final-outro/\n");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
