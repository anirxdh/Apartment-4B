# Credits

## Voices (ElevenLabs)

Every spoken line in the game was generated through **ElevenLabs**' Text-to-Speech API. Three voices from the public Voice Library:

| Role          | Voice ID                            | Voice name                                     |
| ------------- | ----------------------------------- | ---------------------------------------------- |
| Narrator      | `NxGA8X3YhTrnf3TRQf6Q`              | Jerry B. — Dark Villain (British, intense)     |
| Mrs. Hollis   | `YHcCpa6SBWnKDaCPZJQR`              | Mora — Weathered, gritty, raspy                |
| Joe           | `wcIrsZmi758yTtAxuW4l`              | Zelda — Sad and Sobbing                        |

All cues use `eleven_multilingual_v2` with per-tape stability/style overrides (see `scripts/generate-audio.ts`). Auditions for replacements were generated programmatically via `scripts/audition-joe.ts` against the `/v1/shared-voices` endpoint.

## Sound effects (ElevenLabs Sound Generation)

- Woman's scream stinger
- Door slam
- Heartbeat ambient loop
- Lighter flick
- Distant tape hiss

All baked via the `/v1/sound-generation` endpoint with custom prompts in `scripts/generate-audio.ts` and `scripts/bake-entry-voiceover.ts`.

## Music (ElevenLabs Music)

"Margaret's Theme" — dim, sustained pads + faint piano motif — generated via the `/v1/music` endpoint and used as ambient background once Mrs. Hollis's body is found. Prompt in `scripts/generate-audio.ts`.

## 3D + visual assets

All scene geometry (apartments, furniture, lighter, body, key, calendar, chest, closet, bedroom) is **original primitive geometry** built directly in React Three Fiber JSX. No `.gltf` / `.fbx` / `.obj` imports. All textures (wallpaper, rugs, polaroids, the calendar, framed photos, the magazine) are **procedural CanvasTextures** drawn at runtime — there are no image-texture files in the repo.

## Cinematic panels

Cold-open + entry video panel images were generated externally and dropped under `src/intro_video/` and `src/entry_to_house/`. Source prompts live under `prompts/`.

## Custom cursor (start screen)

The lighter cursor on the start screen (`public/lighter-cursor.png`) is derived from a free vector lighter illustration sourced from **Vectorportal.com** (https://www.vectorportal.com), used under their free-use Creative Commons license.

## Built with

- **Zed** (https://zed.dev) — editor and hackathon sponsor
- **ElevenLabs** (https://elevenlabs.io) — voice/SFX/music API and hackathon sponsor
- **Vite** + **React 18** + **TypeScript**
- **React Three Fiber** + **Three.js** + **Drei**
- **Howler.js** (HTMLAudio path for pitch-preserving rate control)
- **Zustand** with `subscribeWithSelector` middleware
- **@react-three/postprocessing** (Noise + Vignette for the PS1 lo-fi look)

## Built by

[anirxdh](https://github.com/anirxdh) for ElevenHacks 2026.

Special thanks to the ElevenLabs Voice Library contributors whose voices made every character possible without a single VO session, and to the Zed team for shipping an editor stable enough to live in for 36 straight hours.
