/**
 * Generate a short test sample using the current ELEVENLABS_NARRATOR_VOICE_ID
 * and print the voice's metadata (name, description, labels) so you can verify
 * what voice that ID actually points to before swapping.
 *
 * Run: npx tsx scripts/test-narrator-voice.ts
 * Output: public/audio/auditions/narrator-test.mp3
 */
import "dotenv/config";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const apiKey = process.env.ELEVENLABS_API_KEY;
const voiceIdEnv = process.env.ELEVENLABS_NARRATOR_VOICE_ID;

if (!apiKey) {
  console.error("ELEVENLABS_API_KEY missing in .env");
  process.exit(1);
}
if (!voiceIdEnv) {
  console.error("ELEVENLABS_NARRATOR_VOICE_ID missing in .env");
  process.exit(1);
}
// Non-null narrowing doesn't carry into the async closure below, so
// re-bind to a `string`-typed local after the env checks.
const voiceId: string = voiceIdEnv;

const client = new ElevenLabsClient({ apiKey });

const LINE =
  "It's two in the morning. Joe wakes to a scream from the floor above. The hallway is colder than it should be, and the door to apartment four-B is already open.";

const outDir = "public/audio/auditions";

async function main() {
  await mkdir(outDir, { recursive: true });

  console.log(`\n  Configured narrator voice ID: ${voiceId}\n`);

  // 1) Fetch voice metadata so we know what this ID actually is
  try {
    const voice = await client.voices.get(voiceId);
    console.log("  Voice metadata:");
    console.log(`    name        : ${voice.name ?? "(no name)"}`);
    console.log(`    category    : ${voice.category ?? "(none)"}`);
    if (voice.labels) {
      console.log(`    labels      : ${JSON.stringify(voice.labels)}`);
    }
    if (voice.description) {
      console.log(`    description : ${voice.description}`);
    }
    console.log("");
  } catch (e) {
    console.log(`  ! could not fetch voice metadata: ${(e as Error).message}\n`);
  }

  // 2) Generate a single sample
  console.log("  Generating sample…");
  const audio = await client.textToSpeech.convert(voiceId, {
    text: LINE,
    modelId: "eleven_multilingual_v2",
    voiceSettings: {
      stability: 0.4,
      similarityBoost: 0.75,
      style: 0.25,
      useSpeakerBoost: true,
    },
    outputFormat: "mp3_44100_128",
  });

  const chunks: Uint8Array[] = [];
  // @ts-ignore
  for await (const chunk of audio) chunks.push(chunk);
  const buf = Buffer.concat(chunks);

  const outPath = join(outDir, "narrator-test.mp3");
  await writeFile(outPath, buf);

  console.log(`  ✓ ${outPath}  (${(buf.length / 1024).toFixed(1)} KB)`);
  console.log(`\n  Play it:`);
  console.log(`    open ${outPath}`);
  console.log(`    # or, with the dev server running:`);
  console.log(`    http://localhost:5173/audio/auditions/narrator-test.mp3\n`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
