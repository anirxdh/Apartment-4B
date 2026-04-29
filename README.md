# Apartment 4B

A first-person lo-fi horror mystery built in 36 hours for **ElevenHacks**, sponsored by **ElevenLabs** and **Zed**.

> 2 AM. Joe wakes to a scream from the apartment upstairs. He goes up to check on Mrs. Hollis. He won't be coming back.

Five cassette tapes. Four locks. One key. One way out — and it's not really a way out at all.

---

## Play

```bash
npm install
npm run dev
# → http://localhost:5173
```

Headphones strongly recommended.

## Controls

| Key            | Action                              |
| -------------- | ----------------------------------- |
| `WASD`         | Move                                |
| `Mouse`        | Look                                |
| `E`            | Interact (pick up tapes, open locks)|
| `F`            | Lighter on / off                    |
| `I`            | Tape inventory                      |
| `M`            | Mute / unmute                       |
| `Esc`          | Pause                               |

## What's in the game

- **Two apartments** (3B and 4B), a stairwell, and a hidden bedroom alcove — all built as raw React Three Fiber primitives. No GLTF imports, no Sketchfab assets.
- **Five tape recordings** voiced by ElevenLabs's Mora (Mrs. Hollis), with progressively unraveling clues — a six-character keypad, a three-letter cipher, a wall calendar with a year on it, a five-color spice-rack pattern, and a final identity reveal.
- **Two custom voices** for Joe (Zelda — sad/sobbing, ElevenLabs) and the narrator (Jerry B. — dark villain, ElevenLabs), used in two cinematic cold-open / entry videos.
- **A 10-minute lighter battery** that ticks down whenever you're playing and triggers the time-loop ending if you run out.
- **A jumpscare ending** with a screen-shaking woman's-scream stinger, then a "Wake again" loop that resets the whole apartment.
- **Persistent save state** across reloads (loop count, collected tapes, solved puzzles).

## Tech stack

- **Vite + React + TypeScript**
- **React Three Fiber** + Three.js + Drei (PointerLockControls)
- **Howler.js** with `html5: true` for pitch-preserving playbackRate
- **Zustand** stores: `gameStore`, `puzzleStore`, `audioStore`, `feedbackStore`
- **ElevenLabs** for every voice, sound effect, and music bed (TTS + Sound Generation + Music API)
- **@react-three/postprocessing** for the lo-fi PS1-style noise + vignette
- **Procedural CanvasTextures** for wallpaper, rugs, polaroids, the calendar — no texture files

See [`CREDITS.md`](./CREDITS.md) for full attributions.

## Repository layout

```
src/
  audio/              Howler-backed audio manager + tape playback + preload manifest
  canvas/             React Three Fiber scenes (Apt3B / Stairs / Apt4B), Player, lights
  hooks/              useGameAudio, useSceneFx, useLighterBattery
  state/              zustand stores: gameStore, puzzleStore, audioStore, feedbackStore
  ui/                 Modal puzzles, HUD, pause, ending sequence, error boundary
  world/              Per-scene obstacle + trigger tables, tape catalogue
  intro_video/        8 cold-open panels (jpg + mp3) + README
  entry_to_house/     4 first-entry panels (jpg + mp3) + heartbeat + door slam
scripts/              Bake scripts that pre-generate all audio via ElevenLabs API
public/audio/         Final shipped MP3s (tapes/, sfx/, music/)
prompts/              Image-generation prompts used for the cinematic panels
```

## How the audio gets baked

Every voice line, sound effect, and music bed is generated **at build time** via the ElevenLabs API and committed to `public/audio/` as plain MP3s. There is no runtime ElevenLabs traffic — the deployed site never calls out.

```bash
# Set keys + voice IDs first
echo 'ELEVENLABS_API_KEY=...'                     >> .env
echo 'ELEVENLABS_NARRATOR_VOICE_ID=NxGA8X3YhTrnf3TRQf6Q' >> .env  # Jerry B.
echo 'ELEVENLABS_MARGARET_VOICE_ID=YHcCpa6SBWnKDaCPZJQR' >> .env  # Mora

npx tsx scripts/generate-audio.ts          # Mrs. Hollis tapes + endings
npx tsx scripts/bake-intro-voiceover.ts    # 8 cold-open panels
npx tsx scripts/bake-entry-voiceover.ts    # 4 entry panels + door slam + heartbeat
```

Each script is **idempotent** — existing MP3s are skipped. Delete a file and it regenerates on the next run.

## Auditioning a voice

The ElevenLabs voice library is huge. Two helpers exist for sanity-checking a voice ID before locking it in:

```bash
npx tsx scripts/test-narrator-voice.ts   # current narrator → metadata + sample
npx tsx scripts/audition-joe.ts          # multi-query candidate search → A/B mp3s
```

Output lands in `public/audio/auditions/` with an `joe-index.html` page so you can play candidates side-by-side in a browser.

## Building for production

```bash
npm run build
npm run preview
```

The Vite build produces a static bundle in `dist/` — every audio file is served as a hashed asset under `/assets/`. No server runtime, no ElevenLabs key required at deploy time.

## Status

- ✅ Cold-open + entry videos (8 + 4 panels)
- ✅ Five tapes with sequential puzzle gating
- ✅ Four lock puzzles (cabinet, closet, chest, color panel)
- ✅ Lighter battery + 60-second scream stingers
- ✅ Front-door key flow + jumpscare overlay
- ✅ Time-loop reset
- ⏳ End video (4 panels) — final outro narration shipping with image assets
- ⏳ Mobile pointer-lock fallback

## License

See [`LICENSE`](./LICENSE).

—

Built by [@anirxdh](https://github.com/anirxdh) for ElevenHacks. Thanks to the [ElevenLabs](https://elevenlabs.io) and [Zed](https://zed.dev) teams for the tools and the deadline.
