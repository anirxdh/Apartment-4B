/**
 * Bake the 4-panel "entry to house" voice-overs into src/entry_to_house/.
 *
 *   1.mp3            narrator   — sets up the scene; Joe opens door, slams shut
 *   1-door-slam.mp3  SFX        — copied from public/audio/sfx/door-slam.mp3
 *   2.mp3            JOE voice  — "Hey? Is anyone here?"
 *   3.mp3            JOE voice  — sees the body
 *   3-heartbeat.mp3  SFX        — generated via ElevenLabs Sound Effects
 *   4.mp3            JOE voice  — locked door
 *
 * Run: npm run bake-entry
 */
import "dotenv/config";
import { copyFile, access, writeFile } from "node:fs/promises";
import { join } from "node:path";

const API_KEY = process.env.ELEVENLABS_API_KEY!;
const NARRATOR_ID = process.env.ELEVENLABS_NARRATOR_VOICE_ID!;
const JOE_ID = "wcIrsZmi758yTtAxuW4l";

if (!API_KEY || !NARRATOR_ID) {
  console.error(
    "Missing env: need ELEVENLABS_API_KEY and ELEVENLABS_NARRATOR_VOICE_ID",
  );
  process.exit(1);
}

const OUT_DIR = "src/entry_to_house";
const DOOR_SLAM_SRC = "public/audio/sfx/door-slam.mp3";

interface Item {
  filename: string;
  text?: string;
  voiceId?: string;
  copyFrom?: string;
  sfxPrompt?: string;
  sfxDuration?: number;
}

const ITEMS: Item[] = [
  {
    filename: "1.mp3",
    voiceId: NARRATOR_ID,
    text: "Joe stepped through the door of apartment 4B. Behind him, the lock clicked into place. He didn't hear it.",
  },
  {
    filename: "1-door-slam.mp3",
    copyFrom: DOOR_SLAM_SRC,
  },
  {
    // Narrator (no Joe voice anywhere in the entry video — third-person only)
    filename: "2.mp3",
    voiceId: NARRATOR_ID,
    text: "Joe called out into the dark apartment, hoping someone would answer. Nobody did.",
  },
  {
    filename: "3.mp3",
    voiceId: NARRATOR_ID,
    text: "Then he saw her. A woman lay still on the kitchen floor. Blood had pooled across the tile around her. Joe could not look away.",
  },
  {
    filename: "3-heartbeat.mp3",
    sfxPrompt:
      "A slow, heavy human heartbeat thumping. Deep low-frequency thumps with a brief soft echo between each beat. Slightly elevated tempo, anxious. Loopable for ten seconds.",
    sfxDuration: 10,
  },
  {
    filename: "4.mp3",
    voiceId: NARRATOR_ID,
    text: "He turned back to the door. It would not open. The lock had set behind him. He had to find another way out of this place.",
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

async function sfx(text: string, duration: number): Promise<Buffer> {
  const res = await fetch("https://api.elevenlabs.io/v1/sound-generation", {
    method: "POST",
    headers: { "xi-api-key": API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      duration_seconds: duration,
      prompt_influence: 0.4,
    }),
  });
  if (!res.ok) throw new Error(`SFX ${res.status}: ${await res.text()}`);
  return Buffer.from(await res.arrayBuffer());
}

async function main() {
  console.log("\nBaking entry-to-house voice-overs into src/entry_to_house/\n");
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
      } else if (it.sfxPrompt) {
        const buf = await sfx(it.sfxPrompt, it.sfxDuration ?? 5);
        await writeFile(out, buf);
        console.log(` ✓ ${(buf.length / 1024).toFixed(1)} KB SFX`);
      }
    } catch (e) {
      console.log(` ✗ ${(e as Error).message}`);
    }
  }
  console.log("\nAll entry-to-house assets ready in src/entry_to_house/\n");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
