/**
 * Lists ElevenLabs voices, ranked for our Margaret use case:
 *   elderly female, capable of multiple emotional registers (scared / calm / sweet).
 *
 * Run: npm run list-voices
 *
 * The script:
 *   1. Fetches your private voices (cloned + library-added) via /v2/voices
 *   2. Fetches public Voice Library voices via /v1/shared-voices?gender=female (paged)
 *   3. Scores each voice by tags/labels for our use case
 *   4. Prints the top candidates with their voice IDs ready to paste into .env
 */
import "dotenv/config";

const API_KEY = process.env.ELEVENLABS_API_KEY;
if (!API_KEY) {
  console.error("ELEVENLABS_API_KEY missing in .env");
  process.exit(1);
}

const HEAD = { "xi-api-key": API_KEY } as const;

interface Voice {
  voice_id: string;
  name: string;
  description?: string | null;
  labels?: Record<string, string> | null;
  category?: string;
  preview_url?: string | null;
}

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
}

async function listMyVoices(): Promise<Voice[]> {
  const res = await fetch("https://api.elevenlabs.io/v2/voices?page_size=100", {
    headers: HEAD,
  });
  if (!res.ok) throw new Error(`my voices: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { voices: Voice[] };
  return data.voices ?? [];
}

async function listSharedVoices(maxPages = 6): Promise<SharedVoice[]> {
  const all: SharedVoice[] = [];
  let nextPageToken: string | undefined;
  for (let page = 0; page < maxPages; page++) {
    const url = new URL("https://api.elevenlabs.io/v1/shared-voices");
    url.searchParams.set("gender", "female");
    url.searchParams.set("age", "old");
    url.searchParams.set("page_size", "30");
    if (nextPageToken) url.searchParams.set("page_token", nextPageToken);
    const res = await fetch(url, { headers: HEAD });
    if (!res.ok) {
      console.warn(`shared voices page ${page}: ${res.status}`);
      break;
    }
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

function scoreVoice(v: Voice | SharedVoice): number {
  const text = JSON.stringify(v).toLowerCase();
  let s = 0;
  // age
  if (text.includes("\"age\":\"old\"") || /elder|elderly|senior|grandma|grand-mother|grandmother|mature/.test(text)) s += 5;
  if (text.includes("middle") || text.includes("middle_aged") || text.includes("middle-aged")) s += 2;
  // gender
  if (text.includes("\"gender\":\"female\"") || text.includes("female")) s += 3;
  // tonal/use-case keywords aligned with horror narrator
  if (/narrat|audiobook|story/.test(text)) s += 3;
  if (/calm|warm|gentle|soft/.test(text)) s += 2;
  if (/horror|sinister|creepy|whisper|haunting|eerie/.test(text)) s += 4;
  if (/character/.test(text)) s += 1;
  if (/raspy|hoarse|gravel/.test(text)) s += 2;
  // penalize obviously-wrong voices
  if (/young|teen|child|youth/.test(text)) s -= 3;
  if (/male/.test(text) && !/female/.test(text)) s -= 5;
  return s;
}

function fmt(v: Voice | SharedVoice, kind: "private" | "library", score: number): string {
  const name = v.name ?? "(unnamed)";
  const id = v.voice_id;
  const labels = (v as Voice).labels;
  const age = (v as SharedVoice).age ?? labels?.age ?? "";
  const accent = (v as SharedVoice).accent ?? labels?.accent ?? "";
  const desc = (v.description ?? "").trim().replace(/\s+/g, " ").slice(0, 90);
  const preview = v.preview_url ? ` 🔊 ${v.preview_url}` : "";
  return `  [${kind}] score=${score.toString().padStart(2)} ${name.padEnd(22)} ${id} ${age && `· age:${age}`} ${accent && `· ${accent}`}${desc && ` — ${desc}`}${preview}`;
}

async function main() {
  console.log("\nFetching your private voices…");
  const mine = await listMyVoices();
  console.log(`  → ${mine.length} private voices\n`);

  console.log("Fetching public Voice Library (gender=female, age=old)…");
  const shared = await listSharedVoices(8);
  console.log(`  → ${shared.length} public voices\n`);

  const scoredMine = mine.map((v) => ({ v, s: scoreVoice(v), kind: "private" as const }));
  const scoredShared = shared.map((v) => ({ v, s: scoreVoice(v), kind: "library" as const }));

  const top = [...scoredMine, ...scoredShared]
    .sort((a, b) => b.s - a.s)
    .slice(0, 25);

  console.log("Top candidates for Margaret (elderly woman, three emotional registers):");
  console.log("──────────────────────────────────────────────────────────────────────────");
  top.forEach(({ v, s, kind }) => console.log(fmt(v, kind, s)));
  console.log("\nPaste a voice_id into ELEVENLABS_MARGARET_VOICE_ID in .env\n");
  console.log("If a voice is from the public library, also click 'Add to my voices' in the");
  console.log("ElevenLabs dashboard so it appears under your account before baking.\n");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
