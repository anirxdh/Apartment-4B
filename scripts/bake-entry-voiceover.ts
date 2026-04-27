/**
 * Bake the 4-panel "entry to house" voice-overs into src/entry_to_house/.
 *
 *   1.mp3            narration  — looking around, calling Mrs. Hollis
 *   1-door-slam.mp3  SFX        — copied from public/audio/sfx/door-slam.mp3
 *   2.mp3            narration  — calling out, panicked
 *   3.mp3            narration  — sees the body
 *   3-heartbeat.mp3  SFX        — generated via ElevenLabs Sound Effects
 *   4.mp3            narration  — trying door, "looks like it's locked"
 *
 * Run: npm run bake-entry
 *
 * Idempotent: existing files are skipped.
 */
import "dotenv/config";
import { copyFile, access, writeFile } from "node:fs/promises";
import { join } from "node:path";

const API_KEY = process.env.ELEVENLABS_API_KEY!;
const NARRATOR_ID = process.env.ELEVENLABS_NARRATOR_VOICE_ID!;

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
  text?: string;       // TTS narration
  copyFrom?: string;   // copy from existing file
  sfxPrompt?: string;  // generate via SFX API
  sfxDuration?: number;
}

/**
 * Narration tone: protagonist's voice, hesitant at first, then panicked.
 * The same narrator from the cold open. Past-tense voiceover discarded
 * here — these are first-person live reactions in the moment.
 */
const ITEMS: Item[] = [
  {
    filename: "1.mp3",
    text: "Mrs. Hollis? It's me from downstairs. I heard the noise. Are you in here?",
  },
  {
    filename: "1-door-slam.mp3",
    copyFrom: DOOR_SLAM_SRC,
  },
  {
    filename: "2.mp3",
    text: "Hey... hello? Is somebody here? The door — the door just slammed shut. Is anyone there?",
  },
  {
    filename: "3.mp3",
    text: "Oh god. Mrs. Hollis. No, no, no... please tell me you're— Mrs. Hollis?",
  },
  {
    filename: "3-heartbeat.mp3",
    sfxPrompt:
      "A slow, heavy human heartbeat thumping. Deep low-frequency thumps with a brief soft echo between each beat. Slightly elevated tempo — anxious. Loopable for ten seconds.",
    sfxDuration: 10,
  },
  {
    filename: "4.mp3",
    text: "Come on. Come on! It's locked. Looks like it's locked from the outside. I need to find a way to get out of here.",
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

async function tts(text: string): Promise<Buffer> {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${NARRATOR_ID}?output_format=mp3_44100_128`;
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
      } else if (it.text) {
        const buf = await tts(it.text);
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

  const readme = `# Entry to House — Video Assets

Panel images and matching audio for the second short video, played
once the player enters Apartment 4B.

| File              | Purpose                                                  |
|-------------------|----------------------------------------------------------|
| 1.jpg + 1.mp3     | Looking around — "Mrs. Hollis? Are you in here?"         |
| 1-door-slam.mp3   | Door slam SFX (overlay AT THE END of shot 1)             |
| 2.jpg + 2.mp3     | Calling out, panicked — "The door just slammed shut..."  |
| 3.jpg + 3.mp3     | Sees the body on the floor — "Oh god. Mrs. Hollis..."    |
| 3-heartbeat.mp3   | Slow heavy heartbeat (loop under shots 3 + 4)            |
| 4.jpg + 4.mp3     | Trying the door — "It's locked from the outside..."      |

## Editing notes

- Each panel: hold ~4–5 seconds with subtle Ken Burns zoom.
- Shot 1: narration plays first; door-slam SFX hits in the LAST second
  of the shot (the door closing IS the trigger that panics shot 2).
- Shot 2: starts immediately after the door slam, no gap.
- Shot 3: heartbeat fades in just as the body comes into frame, kept low
  in the mix so the dialogue stays clear. Continues into shot 4.
- Shot 4: heartbeat gets a touch louder and faster as he yanks the door.
- End the video on a hard cut to BLACK with text "There has to be a way out"
  (or just cut directly into the playable game scene with the same audio
  bed continuing for ~1 second).
- No music bed — let the heartbeat carry the dread. Margaret's Theme can
  enter LATER in gameplay (when tape 4 is collected).
`;
  await writeFile(join(OUT_DIR, "README.md"), readme);
  console.log("\n  ✓ README.md written\n");
  console.log("All entry-to-house assets ready in src/entry_to_house/\n");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
