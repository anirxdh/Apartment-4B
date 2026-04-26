# Stack Research

**Domain:** Browser-based first-person 3D horror mystery game (PS1/lo-fi aesthetic, audio-driven)
**Researched:** 2026-04-26
**Confidence:** HIGH for core stack (R3F, ElevenLabs, Vite, Vercel) — versions verified via npm/official docs in April 2026. MEDIUM for forkable starter selection — no purpose-built "horror starter" exists; recommendations are "best general R3F starter + Skull Hotel as horror reference." HIGH for ElevenLabs SDK code patterns (verified against official ElevenLabs documentation).

---

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| **React** | 19.x | UI framework + R3F host | R3F v9 pairs with React 19; Vercel-native. |
| **TypeScript** | 5.6+ | Type safety | Required by Zed/Agent Mode flow; catches state-machine + audio bugs that would eat hackathon time. |
| **Vite** | 6.x | Dev server + build | Fastest HMR, simplest GLSL/asset import, zero-config Vercel deploy. Pick **Vite over Next.js** for this project — game is a single canvas page, App Router adds zero value but adds complexity. |
| **three.js** | 0.171+ (r171+) | WebGL/WebGPU renderer | Pinned by `@react-three/fiber@9`. r171 (Sep 2025) made WebGPU production-ready with auto WebGL2 fallback — **leave WebGPU off for hackathon**, default WebGL2 path is rock-solid and matches every starter you'll fork. |
| **@react-three/fiber** | 9.6.x | React renderer for Three.js | Industry standard. Required by every R3F library below. |
| **@react-three/drei** | 10.7.x | R3F helpers (PointerLockControls, PositionalAudio, useGLTF, KeyboardControls, Stars, Sky, Loader, Stats) | Saves ~70% of boilerplate. PointerLockControls + KeyboardControls are exactly your FPS input layer. PositionalAudio is exactly your tape/Margaret-humming layer. |
| **@react-three/rapier** | latest stable (~2.x) | Physics + capsule collision | Rust/WASM physics. Pair with `ecctrl` for ready-made first-person capsule controller — solves "walk into walls, walk through doors" without hand-rolling raycasting. |
| **@react-three/postprocessing** | 3.0.4 | Effect composer wrapping `postprocessing` | Drives the **PS1 visual stack**: vertex jitter (custom Effect), Noise (film grain), Vignette, ChromaticAberration, Scanline (CRT), DepthOfField, ColorGrading. Note: package was last published ~April 2025 — stable enough; pinned to `postprocessing@6.x`. |
| **postprocessing** | 6.x | Underlying effects engine | Required peer for `@react-three/postprocessing`. Has built-in Noise, Vignette, ChromaticAberration, Scanline, BrightnessContrast — covers ~80% of the PS1 look out of the box. |
| **ecctrl** | 1.0.96 | First-person capsule controller | **Active maintenance — last published 2 days ago (April 2026).** WASD + jump + crouch + Rapier-collision out of the box. Drop-in. Massive hackathon time-saver vs. hand-rolling PointerLockControls + raycast walk. |
| **@elevenlabs/elevenlabs-js** | 2.44.0 (April 21, 2026) | All audio generation | Official SDK. **Use server-side only** (Vercel API routes) — never ship `apiKey` to the browser. Generate audio at build time or in API routes, then play `.mp3` URLs in the client. |
| **zustand** | 5.x | Game state machine (act, tape progress, AI state, lighter battery, current puzzle) | Lighter than Redux, R3F-friendly, no React re-render storms. Standard pmndrs pairing with R3F. |
| **leva** | 0.10.x | In-browser debug GUI for tuning lighter falloff, fog density, AI patrol radius, jitter strength | Lets non-engineers tune feel during the polish hours. Hide behind `?debug=1` for the demo build. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| **r3f-perf** | latest | FPS / draw-call overlay | During dev only — hackathon-realistic perf budget is 60fps on a MacBook. |
| **maath** | latest (pmndrs) | Math helpers (random points in box, easing, lerp) | Spawn points for polaroid wall, easing the lighter flicker, AI patrol nodes. |
| **tunnel-rat** | latest (pmndrs) | Portal DOM ↔ Canvas children | When the inventory/tape-listening HUD needs to live outside Canvas but be triggered by 3D events. |
| **@react-three/uikit** | 1.0.62 | In-3D-space UI (tape labels, key prompts) | If you want diegetic floating prompts ("Press E to listen") with proper depth occlusion. Optional — DOM HUD via `Html` from drei is faster to ship. |
| **gsap** | 3.x | Timeline-based cutscene animation (jumpscare, fade-to-black, comic panel pacing) | Specifically for the loop ending: clock zoom → fade → couch wake. R3F's `useFrame` is wrong tool for scripted timelines. |
| **howler.js** | 2.2.x | Non-positional UI/ambience audio (rain loop, scream stinger, comic-narration playback) | Use Drei's `<PositionalAudio>` for in-world sounds (tape players, Margaret's humming). Use Howler for global ambience + cutscene narration where positional doesn't apply. Splitting these two lanes avoids fighting the listener graph. |
| **@vercel/analytics** | latest | Free play-funnel data | One line. Tells you if anyone made it past Tape 3. |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| **Zed** + Agent Mode | Primary IDE (hackathon eligibility) | Hard requirement per PROJECT.md. |
| **pnpm** | Package manager | Faster than npm, deterministic. Vercel supports it natively. |
| **Vercel CLI** | `vercel dev` + `vercel deploy --prod` | Preview URLs per branch are great for rubber-ducking the demo with friends. |
| **gltf-transform CLI** | Compress Sketchfab GLBs to Draco/Meshopt | Sketchfab assets are often 50-100MB raw — compress to <5MB before commit. Critical for "load fast on judge laptop." |
| **ffmpeg** | Trim ElevenLabs MP3s, normalize loudness | LUFS-normalize all dialog to -16 LUFS so judges don't blow eardrums on the jumpscare. |

---

## Installation

```bash
# Scaffold (fork starter or fresh)
pnpm create vite apartment-4b --template react-ts
cd apartment-4b

# Core 3D
pnpm add three @react-three/fiber @react-three/drei

# Physics + character controller
pnpm add @react-three/rapier ecctrl

# Post-processing (PS1 look)
pnpm add @react-three/postprocessing postprocessing

# Audio
pnpm add @elevenlabs/elevenlabs-js howler
pnpm add -D @types/howler

# State + UI
pnpm add zustand leva gsap

# Optional polish
pnpm add tunnel-rat @react-three/uikit @vercel/analytics maath

# Dev
pnpm add -D vite typescript @types/three r3f-perf
```

---

## Forkable Starter Repos (ranked for THIS project)

> No public repo nails "first-person + PS1 + horror + R3F" all-in. Recommendation: **start from `wass08/r3f-vite-starter`** for the cleanest base, then **lift specific systems from `JamesHall38/skullhotel.io`** (procedural enemy AI, hiding mechanic patterns) by reading its source. Do **not** try to fork Skull Hotel wholesale — it's a specific game, not a template.

### Tier 1 — Use as base

| Repo | Last Activity | License | Why |
|------|---------------|---------|-----|
| **[wass08/r3f-vite-starter](https://github.com/wass08/r3f-vite-starter)** | Actively maintained (Wawa Sensei keeps it current) | MIT | Cleanest Vite + R3F + TS + Drei boilerplate. Zero opinion overhead. **Recommended fork base.** |
| **[pmndrs/react-three-next](https://github.com/pmndrs/react-three-next)** | Active (pmndrs official) | MIT | Use **only if** you decide you need Next.js. Has nice Canvas-tunnel pattern. Heavier than Vite for our single-page game. |

### Tier 2 — Reference implementations to read & lift from

| Repo | Last Activity | License | What to lift |
|------|---------------|---------|--------------|
| **[JamesHall38/skullhotel.io](https://github.com/JamesHall38/skullhotel.io)** | Active (shipped game) | MIT | **Read everything.** Hunter AI patterns (Raid/Hideout/Hunter behaviors), procedural placement, audio detection, hiding mechanic, Vite + R3F + Firebase architecture. Closest existing R3F horror game. |
| **[pmndrs/ecctrl](https://github.com/pmndrs/ecctrl)** examples folder | Active (~2 days ago) | MIT | Drop-in capsule controller. Use the basic example, strip third-person to first-person (camera attached to capsule head). |
| **[xWxfFle/R3F-First-person-camera](https://github.com/xWxfFle/R3F-First-person-camera)** | Older but works | MIT | Minimal first-person + Rapier collision reference if `ecctrl` ergonomics fight you. |
| **[elevenlabs/elevenlabs-examples](https://github.com/elevenlabs/elevenlabs-examples)** | Active (official) | MIT | Cookbook for TTS, IVC, SFX, Music. Copy-paste-friendly. |

### Tier 3 — Visual reference only

| Repo | Why |
|------|-----|
| **[Codrops PS1 Jitter Shader article + repo](https://tympanus.net/codrops/2024/09/03/how-to-create-a-ps1-inspired-jitter-shader-with-react-three-fiber/)** | Complete working PS1 vertex-jitter shader for R3F. Lift the `onBeforeCompile` material patch directly. |

---

## ElevenLabs JS SDK — Code Patterns

**All four code samples below are server-side (Vercel API routes or Node build script).** The browser receives `.mp3` URLs.

### 1. Text-to-Speech (Margaret's tape lines, Narrator's intro)

```typescript
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import * as fs from "node:fs";

const elevenlabs = new ElevenLabsClient({ apiKey: process.env.ELEVENLABS_API_KEY });

const audio = await elevenlabs.textToSpeech.convert("MARGARET_VOICE_ID", {
  text: "Hi, whoever's listening. I'm Margaret. Please listen carefully.",
  modelId: "eleven_v3",                  // or "eleven_multilingual_v2" for stable
  voiceSettings: { stability: 0.45, similarityBoost: 0.85, style: 0.30, useSpeakerBoost: true },
});

const buffer = Buffer.concat(await audio.toArray());   // audio is a stream
fs.writeFileSync("public/audio/tape-1.mp3", buffer);
```

**Three emotional registers = three voice_settings presets, same `voiceId`:**
- **Scared:** `stability: 0.30, style: 0.55` (more variance, more emotion)
- **Real (Tape 6):** `stability: 0.75, style: 0.10` (flat, lucid, cold)
- **Sweet (hunting):** `stability: 0.55, style: 0.35` (warm, deceptive)

### 2. Instant Voice Cloning (Margaret's source clone)

```typescript
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import fs from "node:fs";

const elevenlabs = new ElevenLabsClient({ apiKey: process.env.ELEVENLABS_API_KEY });

const voice = await elevenlabs.voices.ivc.create({
  name: "Margaret Hollis",
  description: "Elderly woman, fragile, midwestern accent",
  files: [
    fs.createReadStream("./voice-samples/margaret-sample-1.mp3"),
    fs.createReadStream("./voice-samples/margaret-sample-2.mp3"),
  ],
});

console.log("Use this voice ID:", voice.voiceId);
// Save to .env: MARGARET_VOICE_ID=...
```

> **Source audio tip:** ~1-2 minutes of clean elderly-female reading-aloud audio. LibriVox public domain audiobook clips work; trim with ffmpeg, denoise with `audacity` if needed.

### 3. Sound Effects (the scream, door slam, lighter strike, tape hiss)

```typescript
const audioStream = await elevenlabs.textToSoundEffects.convert({
  text: "Bloodcurdling elderly woman scream, single sharp burst, raw and ragged",
  modelId: "eleven_text_to_sound_v2",
  durationSeconds: 3,
  promptInfluence: 0.6,                  // higher = sticks closer to prompt
});

const buffer = Buffer.concat(await audioStream.toArray());
fs.writeFileSync("public/audio/sfx/scream.mp3", buffer);
```

### 4. Music API (Margaret's Theme — slow distorted lullaby)

```typescript
const music = await elevenlabs.music.compose({
  prompt: "Slow eerie music-box lullaby, distorted, low hum underneath, " +
          "minor key, lo-fi, 1950s nursery rhyme corrupted, no vocals",
  musicLengthMs: 90_000,                 // 90s loopable
  modelId: "music_v1",
  forceInstrumental: true,
  outputFormat: "mp3_44100_128",
});

const buffer = Buffer.concat(await music.toArray());
fs.writeFileSync("public/audio/music/margarets-theme.mp3", buffer);
```

### Recommended pattern: a build-time script

Don't generate audio on the fly in production. Make a `scripts/generate-audio.ts` that runs once, commits MP3s to `public/audio/`, and the game just plays static URLs. Saves API quota, removes a runtime failure mode, lets you A/B different `voiceSettings` offline.

---

## PS1 Post-Processing Recipe (the Look)

The PS1 aesthetic is **3 distinct layers** stacked:

### Layer 1 — Vertex jitter (in vertex shader, per-mesh material)
Snap vertex screen position to a low-resolution grid in the vertex shader. Apply via `material.onBeforeCompile` on every loaded GLB. Lift directly from the [Codrops PS1 jitter article](https://tympanus.net/codrops/2024/09/03/how-to-create-a-ps1-inspired-jitter-shader-with-react-three-fiber/).

```glsl
// Inserted into vertex shader:
vec4 pos = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
pos.xyz /= pos.w;
pos.xy = floor(pos.xy * uJitterLevel) / uJitterLevel;   // grid-snap
pos.xyz *= pos.w;
gl_Position = pos;
```

Recommended `uJitterLevel`: 160 (try 80-200 in Leva).

### Layer 2 — Texture filtering + low render resolution
- Set every texture to `THREE.NearestFilter` for `magFilter` and `minFilter`.
- Disable mipmaps on character/prop textures.
- Render at 320×240 → 640×480 internally, scale to viewport (use `gl={{ powerPreference: 'high-performance' }}` and a custom `renderTarget` size). Drei has helpers; or scale the canvas via CSS `image-rendering: pixelated`.

### Layer 3 — Post-processing chain (`@react-three/postprocessing`)

```tsx
import { EffectComposer, Noise, Vignette, ChromaticAberration, Scanline, BrightnessContrast } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";

<EffectComposer multisampling={0}>
  <Noise opacity={0.18} blendFunction={BlendFunction.OVERLAY} />     {/* film grain */}
  <Scanline density={1.2} opacity={0.08} />                          {/* CRT lines */}
  <ChromaticAberration offset={[0.0008, 0.0008]} />                  {/* lens fringe */}
  <Vignette eskil={false} offset={0.25} darkness={0.85} />           {/* dim edges */}
  <BrightnessContrast brightness={-0.05} contrast={0.18} />          {/* crush blacks for the lighter */}
</EffectComposer>
```

### Layer 4 — Fog (Three.js built-in, not a post effect)
```tsx
<fogExp2 attach="fog" args={["#000000", 0.18]} />
```
Exponential fog with high density = lighter cone visibility falls off naturally. Tune in Leva.

### Lighter mechanic
A single `<pointLight>` parented to the camera, ~1.2 units forward, color `#ffaa55`, `intensity={2.5}`, `distance={6}`, `decay={2}`. Multiply intensity by a low-frequency Perlin noise (use `maath/noise`) for the flicker. Multiply harder after Act 5 trigger.

---

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Vite | Next.js (`react-three-next`) | If you wanted SSR/SEO/multi-page — irrelevant for a single-canvas game demo. Skip. |
| `ecctrl` | Roll-your-own `PointerLockControls + Rapier capsule` | If `ecctrl`'s opinions fight you (it's third-person-by-default; you flatten to first-person). For hackathon, accept the opinion. |
| `@react-three/postprocessing` | Raw `postprocessing` library (no React wrapper) | Only if you need fine-grain effect ordering React can't express. You don't, for this. |
| Drei `<PositionalAudio>` for tapes | Custom Web Audio graph | Drei wraps `THREE.PositionalAudio` — fine for distance-attenuated tape players. Custom graph only needed for convolution/reverb (skip for hackathon). |
| Howler for ambience | Drei `<Audio>` (non-positional) | Howler has better global volume / fade / sprite support, which you'll want for the "music swells when body disappears" moment. |
| Static pre-generated audio | Runtime ElevenLabs API calls | Only if you want player-name personalization (already cut from scope). Pre-generate and commit MP3s. |
| MP3 audio | OGG/Opus | MP3 is universally supported. Save the optimization fight for after ship. |
| Sketchfab/Poly Haven assets | Custom modeling | Confirmed in PROJECT.md key decisions. Filter Sketchfab to "downloadable" + "CC-BY" + "low-poly." |
| zustand | jotai / Redux Toolkit | zustand is the pmndrs-blessed choice and integrates without re-render thrash. |

---

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| `react-three-fiber` (unscoped, v6 era) | Deprecated package, abandoned | `@react-three/fiber@9` |
| `drei` (unscoped) | Deprecated | `@react-three/drei@10` |
| Raw Three.js without R3F | You'd hand-roll React/Three lifecycle integration — guaranteed to burn 8+ hackathon hours | R3F |
| Cannon.js / `use-cannon` | Slower than Rapier, dev moved on | `@react-three/rapier` |
| WebGPURenderer (in 2026 it works, but…) | Auto-fallback is solid but some Drei helpers and post-processing effects can have subtle bugs on the WebGPU path. Hackathon = pick the boring path. | Default WebGL2 (R3F's default) |
| Building TTS/Music calls into the **client** | Leaks `ELEVENLABS_API_KEY` to anyone who opens devtools. Your account gets drained. | Pre-generate as a build script, OR put behind a Vercel API route with rate limiting. |
| Hand-coded first-person controller from scratch | 4-8 hours of edge-case bugs (slope handling, head-bob, crouch) you don't have | `ecctrl` (capsule controller) |
| `react-postprocessing` package (singular, old name) | Predecessor name; some search results conflate the two | `@react-three/postprocessing` (scoped) |
| `audioStream.arrayBuffer()` then `Buffer.from()` chains in the browser | The SDK examples show Node patterns; in-browser you'd want `new Audio(URL.createObjectURL(blob))`. Mixing Node + browser patterns wastes time. | Pre-generate Node-side; in browser just `new Audio('/audio/tape-1.mp3')` or Drei `<PositionalAudio url="..." />`. |
| Settings menu, mobile responsive layout, save system | Cut from scope per PROJECT.md | Single Start button + keyboard hint card |

---

## Stack Patterns by Variant

**If a teammate is faster on Next.js than Vite:**
- Use `pmndrs/react-three-next`
- Because: identical R3F stack, just an Next.js shell. Vercel deploy is identical. Don't waste 30 min ramping up someone unfamiliar.

**If `ecctrl` proves opinionated/fights you in hour 4:**
- Strip to bare `<PointerLockControls />` (drei) + manual movement vector + Rapier `KinematicCharacterController`
- Lift from [xWxfFle/R3F-First-person-camera](https://github.com/xWxfFle/R3F-First-person-camera)
- Because: simpler primitives, more control. Cost is ~3 hours.

**If post-processing is killing perf on the demo laptop:**
- Drop ChromaticAberration first, then Scanline, then Noise. Keep Vignette + Fog + vertex jitter — those carry 80% of the look at 5% of the cost.
- Because: post-process passes are full-screen quad draws; vertex jitter is free.

**If ElevenLabs Music API output isn't haunting enough:**
- Use `composition_plan` instead of `prompt` — gives you per-section control (intro / build / drone / outro)
- Or generate a clean lullaby and add convolution reverb + bitcrush in a Web Audio graph at runtime
- Because: prompt mode is fast but blunt; section plan is closer to a director's instruction.

---

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| `@react-three/fiber@9.6` | `react@19`, `three@0.171+` | R3F v9 requires React 19. Don't pin React 18. |
| `@react-three/drei@10.7` | `@react-three/fiber@9` | Drei major bumps with R3F majors — keep them aligned. |
| `@react-three/rapier` (latest) | `@react-three/fiber@9`, `three@0.171+` | Internal `@dimforge/rapier3d-compat` handles WASM; just works. |
| `ecctrl@1.0.96` | `@react-three/rapier` (latest), `@react-three/drei@10` | Active maintenance — published April 2026. |
| `@react-three/postprocessing@3.0.4` | `postprocessing@6.x`, `@react-three/fiber@9` | `postprocessing` is the underlying engine; pin both. |
| `@elevenlabs/elevenlabs-js@2.44` | Node 18+ | **Server-side only.** Don't import in client bundle. |
| `howler@2.2` | All evergreen browsers | Standalone — no R3F coupling required. |

---

## Sources

- **[npm: @react-three/fiber](https://www.npmjs.com/package/@react-three/fiber)** — verified 9.6.0 latest, React 19 pairing — HIGH
- **[npm: @react-three/drei](https://www.npmjs.com/package/@react-three/drei)** — verified 10.7.7 — HIGH
- **[npm: @react-three/postprocessing](https://www.npmjs.com/package/@react-three/postprocessing)** — verified 3.0.4 — HIGH (note: older release, still standard)
- **[npm: ecctrl](https://www.npmjs.com/package/ecctrl)** — verified 1.0.96, published 2 days ago — HIGH
- **[GitHub: pmndrs/ecctrl](https://github.com/pmndrs/ecctrl)** — controller features, examples — HIGH
- **[GitHub: elevenlabs/elevenlabs-js](https://github.com/elevenlabs/elevenlabs-js)** — verified 2.44.0 (April 21, 2026), official package — HIGH
- **[ElevenLabs IVC docs](https://elevenlabs.io/docs/eleven-api/guides/how-to/voices/instant-voice-cloning)** — `voices.ivc.create()` signature — HIGH
- **[ElevenLabs SFX API](https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert)** — `textToSoundEffects.convert()` signature — HIGH
- **[ElevenLabs Music compose](https://elevenlabs.io/docs/api-reference/music/compose)** — `music.compose()` parameters — HIGH
- **[GitHub: JamesHall38/skullhotel.io](https://github.com/JamesHall38/skullhotel.io)** — closest existing R3F horror reference — MEDIUM (active but not a template)
- **[GitHub: wass08/r3f-vite-starter](https://github.com/wass08/r3f-vite-starter)** — recommended fork base — HIGH
- **[Codrops: PS1 Jitter Shader for R3F](https://tympanus.net/codrops/2024/09/03/how-to-create-a-ps1-inspired-jitter-shader-with-react-three-fiber/)** — vertex jitter implementation — HIGH
- **[GitHub: pmndrs/react-three-rapier](https://github.com/pmndrs/react-three-rapier)** — physics + collision — HIGH
- **[GitHub: pmndrs/react-three-next](https://github.com/pmndrs/react-three-next)** — alternative Next.js starter — HIGH
- **[Drei PositionalAudio docs](https://drei.docs.pmnd.rs/abstractions/positional-audio)** — in-world audio — HIGH
- **[Three.js r171 release notes](https://github.com/mrdoob/three.js/releases)** — WebGPU production-ready, fallback — HIGH
- **[Howler.js](https://howlerjs.com/)** — global ambience layer — HIGH

---
*Stack research for: browser-based first-person 3D horror mystery game (Apartment 4B / ElevenHacks)*
*Researched: 2026-04-26*
