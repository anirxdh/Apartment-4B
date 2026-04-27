/**
 * Bake the 8-panel intro-video voice-overs into src/intro_video/{N}.mp3
 *
 * Each MP3 is baked using the narrator voice from .env. Shot 7 has no
 * voice-over — instead, the existing scream SFX is copied to 7.mp3.
 *
 * Run: npm run bake-intro
 *
 * Re-runs are idempotent: existing files are skipped. Delete a file to
 * regenerate it.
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

const OUT_DIR = "src/intro_video";
const SCREAM_SRC = "src/audio/VOXScrm-women_screaming_go_a-Elevenlabs.mp3";

interface Panel {
  n: number;
  text?: string; // omitted = use scream copy instead
  copyFrom?: string;
}

/* Narrator monologue per panel — short, past-tense, paced for ~3-5s. */
const PANELS: Panel[] = [
  {
    n: 1,
    text: "Joe had been living alone in apartment 3B for almost six months. As far as he knew, the rest of the building was empty.",
  },
  {
    n: 2,
    text: "It started raining sometime around midnight. Joe didn't notice it begin.",
  },
  {
    n: 3,
    text: "He had been drinking at home all night. He always did, on Tuesdays.",
  },
  {
    n: 4,
    text: "By one in the morning, he had lost the thread of the night entirely.",
  },
  {
    n: 5,
    text: "He could not even remember falling asleep on the couch.",
  },
  {
    n: 6,
    text: "Then it was two.",
  },
  {
    n: 7,
    // No narration — Shot 7 is the scream stinger. Copy the existing SFX.
    copyFrom: SCREAM_SRC,
  },
  {
    n: 8,
    text: "When he woke, his phone was nowhere. The lighter on the coffee table was the only thing within reach.",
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
    headers: {
      "xi-api-key": API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      model_id: "eleven_multilingual_v2",
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.78,
        style: 0.18,
        use_speaker_boost: true,
      },
    }),
  });
  if (!res.ok) {
    throw new Error(`TTS ${res.status}: ${await res.text()}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

async function main() {
  console.log("\nBaking intro-video voice-overs into src/intro_video/\n");
  for (const p of PANELS) {
    const out = join(OUT_DIR, `${p.n}.mp3`);
    if (await exists(out)) {
      console.log(`  SKIP  ${p.n}.mp3  (already exists)`);
      continue;
    }
    process.stdout.write(`  BAKE  ${p.n}.mp3  ...`);
    try {
      if (p.copyFrom) {
        await copyFile(p.copyFrom, out);
        console.log(` ✓ copied scream`);
      } else if (p.text) {
        const buf = await tts(p.text);
        await writeFile(out, buf);
        console.log(` ✓ ${(buf.length / 1024).toFixed(1)} KB`);
      }
    } catch (e) {
      console.log(` ✗ ${(e as Error).message}`);
    }
  }

  // Write a small README in the folder so the editor knows how to use them.
  const readme = `# Intro Video Assets

Panel images and matching voice-over audio for the 30-second cold-open
demo video.

| File   | Audio                                     | Notes |
|--------|-------------------------------------------|-------|
| 1.jpg  | 1.mp3 — narrator                          | Building exterior, vibe |
| 2.jpg  | 2.mp3 — narrator                          | Rain on the building |
| 3.jpg  | 3.mp3 — narrator                          | Drinking at home |
| 4.jpg  | 4.mp3 — narrator                          | Wall clock at 1:00 AM |
| 5.jpg  | 5.mp3 — narrator                          | Passed out on couch |
| 6.jpg  | 6.mp3 — narrator                          | Wall clock at 2:00 AM |
| 7.jpg  | 7.mp3 — **woman's scream stinger**        | Jolts awake; no narration |
| 8.jpg  | 8.mp3 — narrator                          | Reaching for the lighter |

## Editing notes

- Hold each panel for 3–4 seconds with a slow Ken Burns zoom.
- Crossfade panels with a 200–400 ms dip-to-black between them.
- For Shot 7 (the scream): cut to the panel exactly on the scream's first
  hit — no fade. Hard, jarring transition.
- Music bed: layer the existing \`public/audio/music/margaret-theme.mp3\`
  faded in around Shot 4 and held under everything until the title card.
- Title card after Shot 8: black with "APARTMENT 4B" centered and the
  Vercel demo URL underneath in small monospace.
`;
  await writeFile(join(OUT_DIR, "README.md"), readme);
  console.log("\n  ✓ README.md written\n");
  console.log("All intro-video assets ready in src/intro_video/\n");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
