# Apartment 4B — developer notes

A short tour of how the moving parts fit together. Read this if you want to extend the game (add a new tape, a new puzzle, a new scene).

## The state model (zustand)

All cross-component state lives in **four** zustand stores:

| Store              | Owns                                                                                            |
| ------------------ | ----------------------------------------------------------------------------------------------- |
| `gameStore`        | Phase FSM, scene routing, pause, lighter on/off, lighter battery, ending trigger, loop count.   |
| `puzzleStore`      | Collected tapes (Set), solved puzzles (Set), `hasFrontDoorKey`, `bodyVisible`. Persisted to localStorage. |
| `audioStore`       | `unlocked` (autoplay gate), current subtitle, master mute, `setSubtitleFor(text, ms)` with shared hide-timer cancellation. |
| `feedbackStore`    | Transient UI: pickup-flash key counter, toast text. Not persisted.                              |

Why four stores? Each represents a different invalidation cadence — game-loop state changes constantly, puzzle progress changes ~6 times a session, audio rarely, transient feedback fires per-pickup. Splitting them keeps subscriber re-renders narrow.

`gameStore` and `puzzleStore` both subscribe their own slices to localStorage via `state/persist.ts`. `audioStore.muted` is persisted with a separate one-line `localStorage` write.

## Scene + obstacle config

Every scene's bounds, obstacles, spawn point, and interaction triggers live in **`src/world/obstacles.ts`** as a static `SCENE_CONFIG: Record<SceneId, SceneConfig>`. To add a new scene:

1. Append a `SceneId` to the union in `gameStore.ts`.
2. Add a key to `SCENE_CONFIG` with `bounds`, `obstacles[]`, `spawn`, `triggers[]`.
3. Add a renderer in `src/canvas/scenes/`.
4. Wire it into `GameCanvas.tsx`'s scene switch.

Triggers have five `kind`s — `scene`, `tape`, `puzzle`, `ending`, `key` — and each is handled by a distinct branch in **`Player.tsx`'s `pressInteract`**. Every trigger can have a `requiredTape` and/or `requiredPuzzle` gate.

Conditional obstacles (e.g. Margaret's body, which disappears after tape-4) carry an optional `id` field; `Player.tsx` filters them out per-frame from the collision list when their predicate is false.

## Adding a tape

1. Append a new entry to `TAPES` in `src/world/tapes.ts` with audio URL, transcript, and gating (`requiredPuzzle` / `requiredTape`).
2. Add a `tape` trigger in `obstacles.ts` for the apartment scene with the matching `payload`.
3. Render a `<TapeItem id="tape-N" position={…} />` in the scene file (component already gates on collected/visible state).
4. Add the bake script entry to `scripts/generate-audio.ts` and run it.
5. (Optional) Add a `followUp` field if you want a chained reaction line — `playTape.ts` will play it 600ms after the main cue ends.

## Audio architecture

All in-game audio runs through one of three paths:

- **Howler bus** via `audio/AudioManager.ts` — ambient loops, footstep patters, ducking. Used for sounds that interact with each other (e.g. ducking the wind during a tape playback).
- **`audio/playTape.ts`** — voice cues with subtitles + automatic ambient duck. Subtitle hide-timers route through `audioStore.setSubtitleFor` so a new subtitle cancels any pending auto-clear.
- **One-shots** — direct `new Howl(...)` calls for SFX (door slam, scream, tape pickup chime).

**`html5: true`** is set on every narration cue so that `rate: 1.25` uses the browser's pitch-preserving HTMLAudio time-stretch. With Web Audio (`html5: false`) the playbackRate naively resamples, which pitches Jerry B. up ~25% and breaks the voice.

`audio/preload.ts` primes the HTTP cache for tapes + climax SFX in the background after `started=true` so picking up a tape never stalls.

## Procedural textures

Wallpaper, rugs, polaroids, the calendar, the magazine — all painted into `<canvas>` via `useMemo(() => makeXTexture(), [])` then wrapped in `THREE.CanvasTexture`. The calendar is `makeCalendar1957Texture` in `Apt4B.tsx`; check it out for the pattern.

## Cinematic videos

`ColdOpen.tsx` and `EntryVideo.tsx` are essentially identical state machines:

```
panel index 0 → load Howl → onload sets subtitle + ducks ambient
            ↓
        sound.onend → black flash 80ms → advance index → next Howl
            ↓
        index >= panels.length → completeColdOpen() / completeEntryVideo()
```

Image and audio assets live alongside each other under `src/intro_video/` and `src/entry_to_house/`. Bake scripts in `scripts/` regenerate audio idempotently — delete an MP3 to force a re-bake.

## Ending sequence

`EndingSequence.tsx` has two phases:

1. `jumpscare` — fullscreen `Jumpscare.png` with a scaling/punch animation + violent screen-shake CSS keyframes + the women_screaming SFX at 1.0 rate.
2. `fade` — 2.4s later, fade to black, show "APARTMENT 4B / 2:47 AM / Wake again" button. Click → `incrementLoop()` + `resetForLoop()` and we're back at the couch.

`puzzleStore.resetAll()` is called by `gameStore.restart()` synchronously so the next loop starts clean before any subscriber sees the new state.

## Adding a new sound effect

Easiest path: bake it via `scripts/generate-audio.ts` (see `SFX_LIST`) — it goes straight into `public/audio/sfx/{id}.mp3`. To play it inline, `new Howl({ src: ["/audio/sfx/your-id.mp3"], html5: true }).play()`.

## Voice configuration

Voice IDs live in `.env`:

```
ELEVENLABS_NARRATOR_VOICE_ID=NxGA8X3YhTrnf3TRQf6Q   # Jerry B. - Dark Villain
ELEVENLABS_MARGARET_VOICE_ID=YHcCpa6SBWnKDaCPZJQR   # Mora - weathered/raspy
```

Joe's voice (`wcIrsZmi758yTtAxuW4l` — Zelda - Sad and Sobbing) is hardcoded in the bake scripts. To swap any voice, edit `.env` (or the hardcoded ID), delete the affected MP3s under `public/audio/tapes/` or `src/intro_video/` etc., and re-run the relevant `bake-*` script.

To audition replacements first, use `scripts/audition-joe.ts` or `scripts/test-narrator-voice.ts`.

## Why no glTF / FBX?

Hackathon time pressure + zero artist. Every mesh is a primitive (box, plane, cylinder, torus, sphere, ring) composed in TSX. `MedicineCabinet`, `WoodenChest`, `Closet`, and `Bedroom` are all hand-built in `src/canvas/scenes/Apt4B.tsx`. The trade-off is faster iteration — we can swap the chest's interior contents in 30 seconds.

## Known limitations

- Mobile pointer-lock isn't supported — the game silently fails to capture mouse on iOS Safari.
- The ending-sequence shake is CSS-only and won't reach `<canvas>` content (which is fine — the canvas is hidden by the overlay anyway).
- No analytics / telemetry. Add one if you care about completion rates.
