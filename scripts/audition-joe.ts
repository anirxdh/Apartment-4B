/**
 * Find candidate voices for Joe (scared / frightened / terrified young man)
 * and audition the top 5 with a multi-emotion scared line.
 *
 * Run: npx tsx scripts/audition-joe.ts
 * Output: public/audio/auditions/joe-{name}.mp3 + joe-index.html
 *
 * Strategy:
 *   1. Fetch public Voice Library voices filtered to gender=male, age=young
 *   2. Score by keywords aligned with our use case (scared / panic / horror /
 *      vulnerable / breathy), penalize wrong vibes (calm, narrator, ad-read)
 *   3. Take top 5, generate a sample of each
 *   4. Write an HTML page so you can A/B them
 */
import "dotenv/config";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const API_KEY = process.env.ELEVENLABS_API_KEY;
if (!API_KEY) {
  console.error("ELEVENLABS_API_KEY missing in .env");
  process.exit(1);
}
const HEAD = { "xi-api-key": API_KEY } as const;
const client = new ElevenLabsClient({ apiKey: API_KEY });

interface SharedVoice {
  voice_id: string;
  name: string;
  description?: string | null;
  age?: string | null;
  gender?: string | null;
  accent?: string | null;
  use_case?: string | null;
  preview_url?: string | null;
  free_users_allowed?: boolean;
  category?: string;
  labels?: Record<string, string> | null;
}

const LINE =
  "Hey? Is anyone here? Can you hear me? What... what on earth! Ugh! The door is locked! I need to find the key and get out of here.";

const outDir = "public/audio/auditions";

async function listShared(params: Record<string, string>, maxPages = 6): Promise<SharedVoice[]> {
  const all: SharedVoice[] = [];
  let nextPageToken: string | undefined;
  for (let page = 0; page < maxPages; page++) {
    const url = new URL("https://api.elevenlabs.io/v1/shared-voices");
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    url.searchParams.set("page_size", "30");
    if (nextPageToken) url.searchParams.set("page_token", nextPageToken);
    const res = await fetch(url, { headers: HEAD });
    if (!res.ok) break;
    const data = (await res.json()) as {
      voices: SharedVoice[];
      next_page_token?: string;
      has_more?: boolean;
    };
    all.push(...(data.voices ?? []));
    if (!data.has_more || !data.next_page_token) break;
    nextPageToken = data.next_page_token;
  }
  return all;
}

async function gatherCandidates(): Promise<SharedVoice[]> {
  // Multiple targeted searches, then dedupe by voice_id
  const queries: Record<string, string>[] = [
    { gender: "male", age: "young", use_cases: "characters_animation", language: "en" },
    { gender: "male", age: "young", use_cases: "video_games", language: "en" },
    { gender: "male", age: "middle_aged", use_cases: "characters_animation", language: "en" },
    { gender: "male", accent: "american", use_cases: "characters_animation", language: "en" },
    { gender: "male", use_cases: "characters_animation", search: "scared", language: "en" },
    { gender: "male", use_cases: "characters_animation", search: "horror", language: "en" },
    { gender: "male", search: "terrified", language: "en" },
    { gender: "male", search: "frightened", language: "en" },
    { gender: "male", search: "panic", language: "en" },
  ];
  const seen = new Map<string, SharedVoice>();
  for (const q of queries) {
    const batch = await listShared(q, 3);
    for (const v of batch) if (!seen.has(v.voice_id)) seen.set(v.voice_id, v);
  }
  return [...seen.values()];
}

function score(v: SharedVoice): number {
  const text = JSON.stringify(v).toLowerCase();
  let s = 0;
  // strongly aligned: emotion/horror tags
  if (/scared|terrified|frightened|panic|panicked|fear/.test(text)) s += 8;
  if (/horror|haunt|creepy|sinister|dread/.test(text)) s += 5;
  if (/anxious|nervous|shaken|worried|uneasy|trembling/.test(text)) s += 5;
  if (/vulnerable|desperate|broken|grief|distress/.test(text)) s += 4;
  if (/breath|breathy|whisper|hushed/.test(text)) s += 3;
  if (/character|video[ _-]?game|videogame|videogames/.test(text)) s += 2;
  if (/young|youth|teen|early[_ -]20/.test(text)) s += 2;
  if (/american/.test(text)) s += 2;
  if (/dramatic|emotional/.test(text)) s += 1;
  // penalties — these voices are wrong shape for an in-game terrified protagonist
  if (/narrator|audiobook|narration/.test(text)) s -= 4;
  if (/calm|relaxed|soothing|smooth|warm/.test(text)) s -= 3;
  if (/cheerful|upbeat|friendly|warm/.test(text)) s -= 3;
  if (/commercial|advert|promo|announcer/.test(text)) s -= 4;
  if (/villain|monster|demon|growl|deep[ _-]?bass/.test(text)) s -= 3;
  if (/british|indian|australian|irish|french|spanish|german/.test(text)) s -= 1;
  if (/female/.test(text) && !/male/.test(text)) s -= 8;
  return s;
}

async function tts(voiceId: string): Promise<Buffer> {
  const audio = await client.textToSpeech.convert(voiceId, {
    text: LINE,
    modelId: "eleven_multilingual_v2",
    voiceSettings: {
      stability: 0.42,
      similarityBoost: 0.78,
      style: 0.35,
      useSpeakerBoost: true,
    },
    outputFormat: "mp3_44100_128",
  });
  const chunks: Uint8Array[] = [];
  // @ts-ignore
  for await (const chunk of audio) chunks.push(chunk);
  return Buffer.concat(chunks);
}

function slug(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 30);
}

async function main() {
  await mkdir(outDir, { recursive: true });

  console.log("\nFetching public Voice Library (multi-query: characters/games + scared/horror/terrified)…");
  const shared = await gatherCandidates();
  console.log(`  → ${shared.length} unique candidates\n`);

  // Always include the current Joe (Zelda) for A/B reference
  const ZELDA: SharedVoice = {
    voice_id: "wcIrsZmi758yTtAxuW4l",
    name: "Zelda - Sad and Sobbing (current Joe)",
    description: "Current voice — young american sad/grief, baseline for comparison",
  };

  const scored = shared
    .map((v) => ({ v, s: score(v) }))
    .sort((a, b) => b.s - a.s);

  console.log("Top scored candidates:");
  console.log("──────────────────────────────────────────────");
  scored.slice(0, 12).forEach(({ v, s }) => {
    const desc = (v.description ?? "").slice(0, 80).replace(/\s+/g, " ");
    console.log(
      `  s=${s.toString().padStart(2)}  ${v.name.padEnd(28)} ${v.voice_id}  ${desc}`,
    );
  });
  console.log("");

  const top = [
    { v: ZELDA, name: "00-zelda-current" },
    ...scored.slice(0, 5).map(({ v }) => ({ v, name: slug(v.name) })),
  ];

  console.log("Generating auditions:");
  for (const { v, name } of top) {
    process.stdout.write(`  ${name.padEnd(34)} `);
    try {
      const buf = await tts(v.voice_id);
      await writeFile(join(outDir, `joe-${name}.mp3`), buf);
      console.log(`✓ ${(buf.length / 1024).toFixed(1)} KB`);
    } catch (e) {
      console.log(`✗ ${(e as Error).message}`);
    }
  }

  // HTML index
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Joe — Voice Auditions</title>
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
    .card.current { border-color: #7c5a3f; }
    .name { font-size: 1.1rem; letter-spacing: 0.2em; margin-bottom: 0.3rem; }
    .desc { color: #888; font-size: 0.85rem; margin-bottom: 0.4rem; }
    .id { color: #555; font-size: 0.7rem; }
    audio { width: 100%; margin-top: 0.5rem; filter: invert(0.92) hue-rotate(180deg); }
    .line { font-style: italic; color: #999; border-left: 2px solid #7c5a3f; padding: 0.5rem 1rem; margin: 2rem 0; font-size: 0.9rem; line-height: 1.6; }
    code { background: #1a1a1a; padding: 0.1rem 0.4rem; color: #a0763a; }
  </style>
</head>
<body>
  <h1>JOE</h1>
  <p class="sub">Voice auditions · scared / frightened / terrified young man</p>
  <div class="line">${LINE}</div>
  ${top
    .map(({ v, name }) => {
      const desc = (v.description ?? "").replace(/</g, "&lt;");
      const isCurrent = name === "00-zelda-current";
      return `<div class="card${isCurrent ? " current" : ""}">
    <div class="name">${(v.name ?? name).toUpperCase()}</div>
    <div class="desc">${desc}</div>
    <div class="id">${v.voice_id}</div>
    <audio controls preload="metadata" src="/audio/auditions/joe-${name}.mp3"></audio>
  </div>`;
    })
    .join("\n  ")}
  <p style="color:#555;font-size:0.8rem;margin-top:2rem;">
    Pick one and tell me, or paste its ID — I'll wire it into the bake scripts and re-bake Joe's lines.
  </p>
</body>
</html>`;
  await writeFile(join(outDir, "joe-index.html"), html);
  console.log(`\n  ✓ Index page: public/audio/auditions/joe-index.html`);
  console.log(`    (with dev server: http://localhost:5173/audio/auditions/joe-index.html)\n`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
