/**
 * Generate a short test sample using Joe's voice (the player character).
 * Voice ID is hardcoded — same as in bake-entry-voiceover.ts and
 * generate-audio.ts.
 *
 * Run: npx tsx scripts/test-joe-voice.ts
 * Output: public/audio/auditions/joe-test.mp3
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

const JOE_ID = "wcIrsZmi758yTtAxuW4l";
const client = new ElevenLabsClient({ apiKey });

const LINE =
  "Hey? Is anyone here? Can you hear me? What... what on earth! I hope I'm dreaming. The door is locked. I need to find the key and get out of here.";

const outDir = "public/audio/auditions";

async function main() {
  await mkdir(outDir, { recursive: true });

  console.log(`\n  Joe voice ID: ${JOE_ID}\n`);

  try {
    const voice = await client.voices.get(JOE_ID);
    console.log("  Voice metadata:");
    console.log(`    name        : ${voice.name ?? "(no name)"}`);
    console.log(`    category    : ${voice.category ?? "(none)"}`);
    if (voice.labels) console.log(`    labels      : ${JSON.stringify(voice.labels)}`);
    if (voice.description) console.log(`    description : ${voice.description}`);
    console.log("");
  } catch (e) {
    console.log(`  ! could not fetch voice metadata: ${(e as Error).message}\n`);
  }

  console.log("  Generating sample…");
  const audio = await client.textToSpeech.convert(JOE_ID, {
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
  const buf = Buffer.concat(chunks);

  const outPath = join(outDir, "joe-test.mp3");
  await writeFile(outPath, buf);

  console.log(`  ✓ ${outPath}  (${(buf.length / 1024).toFixed(1)} KB)\n`);
  console.log(`  Play it: open ${outPath}\n`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
