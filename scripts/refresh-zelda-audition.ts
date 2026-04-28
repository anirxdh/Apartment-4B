/**
 * Regenerate just Zelda's audition sample (joe-00-zelda-current.mp3) using
 * the current LINE in audition-joe.ts. Also updates the line in joe-index.html
 * so the page reflects what the audio is actually saying.
 */
import "dotenv/config";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { writeFile, readFile } from "node:fs/promises";

const apiKey = process.env.ELEVENLABS_API_KEY!;
const client = new ElevenLabsClient({ apiKey });

const ZELDA_ID = "wcIrsZmi758yTtAxuW4l";
const LINE =
  "Hey? Is anyone here? Can you hear me? What... what on earth! Ugh! The door is locked! I need to find the key and get out of here.";

const outMp3 = "public/audio/auditions/joe-00-zelda-current.mp3";
const indexHtml = "public/audio/auditions/joe-index.html";

async function main() {
  console.log(`\nRegenerating Zelda audition with new line…\n  "${LINE}"\n`);
  const audio = await client.textToSpeech.convert(ZELDA_ID, {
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
  await writeFile(outMp3, buf);
  console.log(`  ✓ ${outMp3}  (${(buf.length / 1024).toFixed(1)} KB)`);

  // Patch the visible LINE inside joe-index.html
  try {
    const html = await readFile(indexHtml, "utf8");
    const patched = html.replace(
      /<div class="line">[\s\S]*?<\/div>/,
      `<div class="line">${LINE}</div>`,
    );
    await writeFile(indexHtml, patched);
    console.log(`  ✓ updated displayed line in ${indexHtml}`);
  } catch (e) {
    console.log(`  ! could not patch HTML: ${(e as Error).message}`);
  }

  console.log(`\nReload joe-index.html in the browser (Cmd+Shift+R) to hear it.\n`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
