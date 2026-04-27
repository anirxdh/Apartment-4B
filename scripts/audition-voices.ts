/**
 * Generate a short Margaret-style sample for each candidate voice so the
 * developer can A/B them in the browser.
 *
 * Run: npm run audition-voices
 * Output: public/audio/auditions/{name}.mp3 + index.html
 * Listen: http://localhost:5173/audio/auditions/
 */
import "dotenv/config";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const apiKey = process.env.ELEVENLABS_API_KEY;
if (!apiKey) {
  console.error("ELEVENLABS_API_KEY missing in .env");
  process.exit(1);
}

const client = new ElevenLabsClient({ apiKey });

const candidates = [
  { name: "eleanor", id: "2qQJWjw5XdG80GreshqG", desc: "Refined British older woman" },
  { name: "carol", id: "5u41aNhyCU6hXOcjPPv0", desc: "Relatable likeable American grandma" },
  { name: "bunaya", id: "dvWFQHCY2Y64dYruqGaE", desc: "Mysterious & chilling, horror-built" },
  { name: "mora", id: "YHcCpa6SBWnKDaCPZJQR", desc: "Weathered, gritty, raspy" },
  { name: "maria", id: "wGcFBfKz5yUQqhqr0mVy", desc: "Octogenarian storykeeper" },
];

// One scared-Margaret-style line, deliberately fragmented for vulnerability.
const LINE =
  "Hi... whoever's listening to this. I'm Margaret. Please... listen carefully. Something is wrong in this building. I've hidden these tapes... so that someone might know. Find the next one... by the spice jars in the kitchen.";

const outDir = "public/audio/auditions";

async function generate(c: typeof candidates[number]) {
  process.stdout.write(`  ${c.name.padEnd(10)} `);
  const audio = await client.textToSpeech.convert(c.id, {
    text: LINE,
    modelId: "eleven_multilingual_v2",
    voiceSettings: {
      stability: 0.35,
      similarityBoost: 0.78,
      style: 0.3,
      useSpeakerBoost: true,
    },
    outputFormat: "mp3_44100_128",
  });

  const chunks: Uint8Array[] = [];
  // SDK returns an async iterable of chunks
  // @ts-ignore -- runtime contract
  for await (const chunk of audio) chunks.push(chunk);
  const buf = Buffer.concat(chunks);
  await writeFile(join(outDir, `${c.name}.mp3`), buf);
  console.log(`✓ ${(buf.length / 1024).toFixed(1)} KB`);
}

async function main() {
  await mkdir(outDir, { recursive: true });
  console.log("\nGenerating Margaret auditions (one scared-tape line per voice):\n");
  for (const c of candidates) {
    try {
      await generate(c);
    } catch (e) {
      console.log(`✗ ${(e as Error).message}`);
    }
  }

  // Simple HTML page so the user can play them all from one place
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Margaret — Voice Auditions</title>
  <style>
    body {
      background: #0a0a0a;
      color: #d8d2c2;
      font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
      padding: 3rem 2rem;
      max-width: 720px;
      margin: 0 auto;
    }
    h1 { letter-spacing: 0.3em; font-weight: 400; }
    .sub { color: #7c5a3f; letter-spacing: 0.15em; font-size: 0.8rem; text-transform: uppercase; margin-bottom: 2.5rem; }
    .card {
      border: 1px solid #2a2a2a;
      padding: 1.2rem 1.4rem;
      margin-bottom: 1rem;
      background: #050505;
    }
    .name {
      font-size: 1.2rem;
      letter-spacing: 0.2em;
      margin-bottom: 0.3rem;
      color: #d8d2c2;
    }
    .desc { color: #888; font-size: 0.85rem; margin-bottom: 0.9rem; }
    .id { color: #555; font-size: 0.7rem; font-family: monospace; }
    audio { width: 100%; margin-top: 0.5rem; filter: invert(0.92) hue-rotate(180deg); }
    .line {
      font-style: italic;
      color: #999;
      border-left: 2px solid #7c5a3f;
      padding: 0.5rem 1rem;
      margin: 2rem 0;
      font-size: 0.9rem;
      line-height: 1.6;
    }
    .footer { color: #555; font-size: 0.8rem; margin-top: 2rem; }
    code { background: #1a1a1a; padding: 0.1rem 0.4rem; border-radius: 2px; color: #a0763a; }
  </style>
</head>
<body>
  <h1>MARGARET</h1>
  <p class="sub">Voice auditions · pick one · paste the ID into .env</p>

  <div class="line">${LINE}</div>

  ${candidates
    .map(
      (c) => `<div class="card">
    <div class="name">${c.name.toUpperCase()}</div>
    <div class="desc">${c.desc}</div>
    <div class="id">${c.id}</div>
    <audio controls preload="metadata" src="/audio/auditions/${c.name}.mp3"></audio>
  </div>`,
    )
    .join("\n  ")}

  <p class="footer">
    Pick your favourite, then update <code>ELEVENLABS_MARGARET_VOICE_ID</code>
    in <code>.env</code> with the matching ID.
  </p>
</body>
</html>`;

  await writeFile(join(outDir, "index.html"), html);

  console.log(`\n  ✓ Playback page: http://localhost:5173/audio/auditions/`);
  console.log("\nPick a voice → paste its ID into ELEVENLABS_MARGARET_VOICE_ID in .env\n");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
