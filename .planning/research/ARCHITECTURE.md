# Architecture Research

**Domain:** Browser-based first-person 3D horror game (R3F + ElevenLabs, hackathon scope)
**Researched:** 2026-04-26
**Confidence:** HIGH (Zustand/R3F/Web Audio patterns are well-documented; AI/audio architecture is informed by 2024–2026 community practice)

---

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          REACT APP (root)                                │
│   ┌──────────────────┐  ┌─────────────────┐  ┌─────────────────────┐    │
│   │  IntroPanels     │  │   GameCanvas    │  │   HUD / DOM Overlay │    │
│   │  (DOM, comic)    │  │   (R3F Canvas)  │  │   (subtitles, hint) │    │
│   └────────┬─────────┘  └────────┬────────┘  └──────────┬──────────┘    │
│            │                     │                       │              │
│            └─────────┬───────────┴───────────┬───────────┘              │
│                      ▼                       ▼                          │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │                  SCENE ROUTER (drives by gamePhase)             │   │
│   │  ┌──────────┐  ┌────────┐  ┌───────────┐  ┌─────────────────┐  │   │
│   │  │ Apt 3B   │  │ Stairs │  │  Apt 4B   │  │  LoopReturn     │  │   │
│   │  │ (couch)  │  │ Scene  │  │ (5 rooms) │  │  (cold-open re) │  │   │
│   │  └────┬─────┘  └───┬────┘  └─────┬─────┘  └────────┬────────┘  │   │
│   └───────┼────────────┼─────────────┼─────────────────┼───────────┘   │
│           │            │             │                 │               │
│           ▼            ▼             ▼                 ▼               │
│   ┌──────────────────────────────────────────────────────────────────┐  │
│   │                       SHARED ENTITIES (in scene)                 │  │
│   │  ┌────────────┐  ┌────────────┐  ┌───────────┐  ┌────────────┐  │  │
│   │  │ Player     │  │ Lighter    │  │ Margaret  │  │ Interact-  │  │  │
│   │  │ Controller │  │ Controller │  │   AI      │  │ ables      │  │  │
│   │  │ (PtrLock)  │  │ (pointLgt) │  │ (FSM)     │  │ (tape, lock)│ │  │
│   │  └─────┬──────┘  └─────┬──────┘  └─────┬─────┘  └─────┬──────┘  │  │
│   └────────┼───────────────┼────────────────┼──────────────┼─────────┘  │
│            │ refs/useFrame │                │              │            │
│            ▼               ▼                ▼              ▼            │
├─────────────────────────────────────────────────────────────────────────┤
│                      ZUSTAND STORES (single source of truth)            │
│   ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐   │
│   │ useGameStore │ │ usePuzzle    │ │ useAudio     │ │ useAIStore   │   │
│   │ (phase, act, │ │ Store        │ │ Store        │ │ (ai phase,   │   │
│   │  loopCount)  │ │ (tapes, locks│ │ (vol, mute,  │ │  detection,  │   │
│   │              │ │  symbolOrder)│ │  cue queue)  │ │  patrol idx) │   │
│   └──────┬───────┘ └──────┬───────┘ └──────┬───────┘ └──────┬───────┘   │
└──────────┼────────────────┼────────────────┼────────────────┼──────────┘
           │                │                │                │
           ▼                ▼                ▼                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         SERVICE LAYER (vanilla TS)                      │
│   ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────────┐  │
│   │  AudioManager    │  │  ElevenLabs      │  │  AssetPreloader      │  │
│   │  (Web Audio API, │  │  Client          │  │  (GLTF, audio buffer │  │
│   │   buses, ducking)│  │  (TTS / Music)   │  │   caches; build-time)│  │
│   └────────┬─────────┘  └────────┬─────────┘  └──────────┬───────────┘  │
└────────────┼─────────────────────┼───────────────────────┼──────────────┘
             ▼                     ▼                       ▼
        Web Audio API         ElevenLabs API          /public assets
       (buses, gains)         (pre-baked at         (Sketchfab GLB,
                              build, cached MP3s)    Poly Haven HDRIs)
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| **GameCanvas** | Hosts R3F `<Canvas>`, mounts SceneRouter | Single React component, sets gl/dpr |
| **SceneRouter** | Selects which scene mounts based on `gamePhase` | Conditional render of `<Apt3B>`, `<Apt4B>`, etc. |
| **Apt3B / Apt4B / Stairs** | Static room geometry, props, interactables placement | R3F group with `useGLTF` model + props |
| **PlayerController** | Pointer-lock + WASD movement, drunk-sway, head bob | Drei `PointerLockControls` + `useFrame` ref-mutate |
| **LighterController** | Owns the cone `<spotLight>` / `<pointLight>`, flicker, battery | `useFrame` mutates `light.intensity`; reads `useGameStore.tension` |
| **MargaretAI** | FSM (Idle/Patrol/Suspect/Chase), navigates patrol nodes, raycast LOS | Vanilla FSM in `useFrame`, writes to `useAIStore` |
| **InteractableHotspot** | Tape/locker/door — handles hover, raycast distance check, dispatch on use | Reusable component with `onInteract` callback |
| **AudioManager** | Singleton service: Web Audio buses (music / ambient / voice / sfx), ducking, looping | Vanilla TS class, instantiated once in app root |
| **ElevenLabsClient** | Thin wrapper: load pre-generated voice clips by ID, play via AudioManager | Map of `tapeId → audioBuffer`, lazy-decoded |
| **HUD / SubtitleOverlay** | DOM-side: subtitles, lighter battery icon, currently-playing tape title, control hints | React components outside `<Canvas>` |
| **IntroPanels / OutroLoop** | DOM-side cinematic: comic panels (Act 1) and loop fade (Act 6 ending) | Plain React + CSS keyframes; orchestrates AudioManager |
| **useGameStore** | Top-level FSM: gamePhase (`intro/wake/explore/hunt/jumpscare/loop`), act, loopCount | Zustand store with named transitions (`advanceTo()`) |
| **usePuzzleStore** | Tape collection set, locker open set, symbol order, address-derived combo | Zustand store; pure data + derived selectors |
| **useAudioStore** | Reactive UI state about audio (current subtitle, master volume, mute) | Zustand store; AudioManager writes here when cues fire |
| **useAIStore** | Margaret FSM state, last-known player position, detection level | Zustand store; AI writes here, HUD/audio read |

---

## Recommended Project Structure

```
src/
├── main.tsx                    # React root, mounts <App/>
├── App.tsx                     # Top-level: IntroPanels | GameCanvas | LoopReturn (driven by gamePhase)
│
├── canvas/                     # Everything inside <Canvas>
│   ├── GameCanvas.tsx          # The <Canvas> + Suspense wrapper
│   ├── SceneRouter.tsx         # Switches Apt3B / Stairs / Apt4B by phase
│   ├── scenes/
│   │   ├── Apt3B.tsx           # Player's apartment (couch start, door)
│   │   ├── Stairs.tsx          # Stairwell connecting 3B → 4B
│   │   └── Apt4B/
│   │       ├── index.tsx       # Composition: rooms + interactables + Margaret
│   │       ├── Kitchen.tsx
│   │       ├── Bedroom.tsx
│   │       ├── LivingRoom.tsx
│   │       ├── BackRoom.tsx    # Freezer / pickled jars
│   │       └── Bathroom.tsx    # Medicine cabinet
│   ├── player/
│   │   ├── PlayerController.tsx  # PointerLock + WASD
│   │   ├── DrunkSway.ts          # useFrame helper
│   │   └── LighterController.tsx # The torch + battery + flicker
│   ├── entities/
│   │   ├── MargaretAI.tsx        # FSM + nav
│   │   ├── ai/
│   │   │   ├── fsm.ts            # Vanilla state machine
│   │   │   ├── patrol.ts         # Patrol-node logic
│   │   │   └── detection.ts      # Raycast LOS + lighter check
│   │   └── interactables/
│   │       ├── TapeItem.tsx      # Pickup → triggers tape playback
│   │       ├── Locker.tsx        # Combo-input locker
│   │       ├── DoorLock.tsx
│   │       └── Hotspot.tsx       # Generic interactable base
│   ├── effects/
│   │   ├── PostProcessing.tsx    # Vertex jitter, grain, scanlines (postprocessing lib)
│   │   ├── Fog.tsx
│   │   └── ScreenShake.ts
│   └── debug/
│       └── DebugOverlay.tsx      # Stats, AI state viz, gated by ?debug=1
│
├── ui/                          # DOM-side UI (outside Canvas)
│   ├── IntroPanels.tsx           # Act 1 comic panels
│   ├── HUD.tsx                   # Lighter icon, control hints
│   ├── SubtitleOverlay.tsx       # Reads useAudioStore.currentSubtitle
│   ├── PuzzleInputs/
│   │   ├── ComboLockUI.tsx       # 4-digit combo entry
│   │   └── SymbolOrderUI.tsx     # Tape 4 symbol puzzle
│   ├── LoopReturn.tsx            # Ending loop fade-in
│   └── StartScreen.tsx
│
├── audio/                       # Audio service layer
│   ├── AudioManager.ts           # Singleton; buses, ducking, scheduling
│   ├── ElevenLabsClient.ts       # Pre-baked clip loader (build-time MP3s)
│   ├── cues.ts                   # Mapping: cueId → { buffer, bus, ducks?, loop? }
│   ├── tapes.ts                  # Tape metadata (id, transcript for subtitles, audio file)
│   └── ambient.ts                # Ambient layer descriptions (rain, hum, theme)
│
├── state/                       # Zustand stores
│   ├── useGameStore.ts           # gamePhase, act, loopCount, advanceTo()
│   ├── usePuzzleStore.ts         # tapesCollected, locksOpen, symbolOrder, combos
│   ├── useAudioStore.ts          # subtitle, masterVolume, mute, currentlyPlaying
│   ├── useAIStore.ts             # ai.state, detection, lastSeen
│   └── selectors.ts              # Derived selectors (e.g., canEscape = locksOpen.has('frontDoor'))
│
├── content/                     # Static config, no logic
│   ├── puzzles.ts                # Puzzle definitions, expected combos
│   ├── narrative.ts              # Tape transcripts, narrator lines
│   └── patrolNodes.ts            # Margaret's patrol path coords
│
├── hooks/
│   ├── useInteract.ts            # Distance + crosshair-aim check
│   ├── useTapePlayback.ts        # Plays a tape, updates subtitles, marks collected
│   └── useFlicker.ts             # Reusable light flicker generator
│
├── lib/
│   ├── assetPreloader.ts         # Pre-decode all audio buffers on start
│   └── analytics.ts              # (optional) playthrough beacons
│
└── assets/                      # Imported via Vite (small) or referenced from /public
    └── (GLBs, textures referenced by paths in /public/models, /public/audio)

/public/
├── models/                       # GLB files from Sketchfab/Mixamo
├── audio/
│   ├── tapes/                    # tape-1.mp3 ... tape-6.mp3 (pre-generated via ElevenLabs CLI)
│   ├── narrator/                 # narrator-01.mp3 ... narrator-04.mp3
│   ├── music/                    # margarets-theme.mp3
│   ├── ambient/                  # rain-loop.mp3, building-creaks.mp3
│   └── sfx/                      # scream.mp3, lighter-flick.mp3, tape-hiss.mp3
└── textures/                     # CRT scanlines, vignette, etc.
```

### Structure Rationale

- **`canvas/` vs `ui/`:** Hard split between things inside `<Canvas>` (R3F/three.js components) and things outside (DOM React). Mixing them is the #1 source of context-bridge pain in R3F apps.
- **`canvas/scenes/`:** Each scene is a self-contained module that mounts/unmounts cleanly. The `SceneRouter` makes the Act 6 → Loop transition trivial: unmount Apt4B, mount Apt3B again, reset `useGameStore.gamePhase = 'wake'`.
- **`audio/` is service-layer (no React):** AudioManager is a vanilla singleton because Web Audio nodes don't belong in React's render tree. Stores are the bridge.
- **`state/` (Zustand) sits below everything:** Both Canvas and DOM read the same stores. No prop-drilling, no Context (Context inside Canvas re-renders the whole subtree — documented R3F pitfall).
- **`content/` is pure data:** Tape transcripts, patrol coords, puzzle answers — separated from logic so a non-coder (or you at 3 AM) can tweak narrative without touching components.
- **`/public/audio/` is pre-baked, not runtime-generated:** Hackathon scope demands ElevenLabs calls happen *during build/dev*, not at play time. See AudioManager pattern below.

---

## Architectural Patterns

### Pattern 1: Game-Phase FSM (top-level, drives everything)

**What:** A single Zustand store holds `gamePhase: 'intro' | 'wake' | 'explore' | 'hunt' | 'jumpscare' | 'loop'`. Scene mounting, audio cues, AI activation, and HUD all subscribe to it. Transitions are explicit named methods, not free `set()` calls.

**When to use:** Whenever a game has linear acts with hard transitions (this game has six). Prevents "we're somehow in hunt mode but the body is still here" bugs.

**Trade-offs:**
- Pro: One read tells you "what's happening." Easy to debug, easy to checkpoint.
- Pro: Every system can `subscribe()` to phase change without coupling to who triggered it.
- Con: Risk of god-store if you put *everything* in here. Keep this one narrow — phase + act + loopCount only.
- Verdict for this project: **Plain Zustand is sufficient.** XState would be cleaner academically, but adds a 30-min learning tax and weight you don't need for 6 linear states. Use Zustand and write the transitions as documented methods.

**Example:**
```typescript
// state/useGameStore.ts
import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

type Phase = 'intro' | 'wake' | 'explore' | 'hunt' | 'jumpscare' | 'loop';

export const useGameStore = create<{
  phase: Phase;
  loopCount: number;
  startGame: () => void;
  finishIntro: () => void;
  enterApt4B: () => void;
  triggerHunt: () => void;       // called after Tape 4 + body-gone trigger
  triggerJumpscare: () => void;  // called when key turns in front door
  resetToCouch: () => void;      // the loop
}>()(
  subscribeWithSelector((set, get) => ({
    phase: 'intro',
    loopCount: 0,
    startGame:        () => set({ phase: 'intro', loopCount: 0 }),
    finishIntro:      () => set({ phase: 'wake' }),
    enterApt4B:       () => set({ phase: 'explore' }),
    triggerHunt:      () => set({ phase: 'hunt' }),
    triggerJumpscare: () => set({ phase: 'jumpscare' }),
    resetToCouch:     () => set({
      phase: 'wake',
      loopCount: get().loopCount + 1,
    }),
  }))
);

// Subscribers (e.g. AudioManager) react to transitions:
useGameStore.subscribe(
  s => s.phase,
  (phase, prev) => audioManager.onPhaseChange(prev, phase)
);
```

### Pattern 2: Service-Layer AudioManager (vanilla, not React)

**What:** A singleton class that owns the `AudioContext`, four bus `GainNode`s (music/ambient/voice/sfx), a buffer cache, and a small cue scheduler. React only *triggers* it (`audioManager.play('tape-3')`) and *reads* derived UI state from `useAudioStore`.

**When to use:** Always for games where audio is more than one-shot SFX. Putting Web Audio nodes inside React's lifecycle leads to nodes being recreated on every render and clipping/clicks on transitions.

**Trade-offs:**
- Pro: Sub-frame ducking, scheduling, and crossfades work properly (impossible via React state).
- Pro: AudioManager survives scene unmount — critical for the loop ending where ambient must persist.
- Con: It's a singleton. Test by exposing the constructor; in prod, instantiate in `main.tsx` once.

**Example:**
```typescript
// audio/AudioManager.ts
type Bus = 'music' | 'ambient' | 'voice' | 'sfx';

class AudioManager {
  private ctx = new AudioContext();
  private buses: Record<Bus, GainNode>;
  private master = this.ctx.createGain();
  private buffers = new Map<string, AudioBuffer>();
  private active = new Map<string, AudioBufferSourceNode>();

  constructor() {
    this.master.connect(this.ctx.destination);
    this.buses = {
      music:   this.makeBus(0.6),
      ambient: this.makeBus(0.5),
      voice:   this.makeBus(1.0),
      sfx:     this.makeBus(0.9),
    };
  }
  private makeBus(initial: number) {
    const g = this.ctx.createGain();
    g.gain.value = initial;
    g.connect(this.master);
    return g;
  }

  async load(id: string, url: string) {
    const buf = await fetch(url).then(r => r.arrayBuffer())
      .then(b => this.ctx.decodeAudioData(b));
    this.buffers.set(id, buf);
  }

  play(id: string, opts: { bus: Bus; loop?: boolean; ducks?: Bus[] } = { bus: 'sfx' }) {
    const buf = this.buffers.get(id);
    if (!buf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = !!opts.loop;
    src.connect(this.buses[opts.bus]);
    src.start();
    this.active.set(id, src);

    // Ducking: voice ducks music + ambient
    if (opts.ducks?.length) {
      opts.ducks.forEach(b => this.rampBus(b, 0.15, 0.3));
      src.onended = () => opts.ducks!.forEach(b => this.rampBus(b, 0.5, 0.6));
    }
    // Mirror to UI store
    useAudioStore.setState({ currentlyPlaying: id });
  }

  private rampBus(bus: Bus, target: number, time: number) {
    const g = this.buses[bus].gain;
    g.cancelScheduledValues(this.ctx.currentTime);
    g.linearRampToValueAtTime(target, this.ctx.currentTime + time);
  }

  onPhaseChange(prev: string, next: string) {
    if (next === 'hunt') {
      this.play('margarets-theme', { bus: 'music', loop: true });
      this.play('humming-loop',    { bus: 'ambient', loop: true });
    }
    if (next === 'jumpscare') {
      this.stopAll(); // dramatic cut
      this.play('scream', { bus: 'sfx' });
    }
    if (next === 'wake' && prev === 'jumpscare') {
      // Loop reset: ambient rain only, nothing else
      this.stopAll();
      this.play('rain-loop', { bus: 'ambient', loop: true });
    }
  }
  // stopAll(), setMaster(), etc.
}

export const audioManager = new AudioManager();
```

### Pattern 3: Pre-Baked ElevenLabs Clips (NOT runtime generation)

**What:** Generate all Margaret/narrator voice lines and Margaret's Theme at *build time* (or via a one-time CLI script), commit the MP3s to `/public/audio/`. AudioManager loads them as `AudioBuffer`s on game start. No live API calls during play.

**When to use:** Any hackathon-scope game with finite, scripted dialogue. The only reason to call ElevenLabs at runtime would be dynamic player-name TTS — which the spec explicitly cuts ("Real-time dynamic name personalization in TTS — Cut for tech simplicity").

**Trade-offs:**
- Pro: Zero latency on cue trigger, zero API failure risk during demo, zero per-play cost.
- Pro: Iteratable — re-run the bake script when you tweak a line, commit new MP3.
- Con: Doesn't showcase "live" ElevenLabs streaming (which judges might value). Mitigate by mentioning in submission that voices were *generated by ElevenLabs* — the value is in the output quality, not the runtime call.

**Example:**
```typescript
// scripts/bake-voices.ts (run with `bun scripts/bake-voices.ts` once)
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';
import { writeFileSync } from 'fs';
import { LINES } from '../src/content/narrative';

const client = new ElevenLabsClient({ apiKey: process.env.ELEVENLABS_API_KEY! });
for (const { id, voiceId, text, settings } of LINES) {
  const audio = await client.textToSpeech.convert(voiceId, {
    text,
    voiceSettings: settings,  // stability/similarity per emotional register
    outputFormat: 'mp3_44100_128',
  });
  writeFileSync(`public/audio/voice/${id}.mp3`, Buffer.from(audio));
}
```

### Pattern 4: AI as Vanilla FSM in `useFrame` + Zustand Mirror

**What:** `MargaretAI` is an R3F component that owns a ref to the enemy mesh and runs its FSM tick in `useFrame`. State transitions are pure functions. Only the *current state name* is mirrored to `useAIStore` (so the audio system can react: "Margaret entered Suspect → play hum cue").

**When to use:** Single-enemy games. For multi-enemy or behavior-tree complexity, reach for a library — but you have one enemy.

**Trade-offs:**
- Pro: 60fps movement happens entirely outside React. Detection raycasts run once per frame, cheap.
- Pro: FSM is testable in isolation (pure function `tick(state, world) → newState`).
- Con: Hand-rolled — no visualizer like XState provides. Mitigate with a `DebugOverlay` that prints `ai.state` + line to player.

**Example:**
```typescript
// canvas/entities/ai/fsm.ts — pure tick function
type AIState = 'Idle' | 'Patrol' | 'Suspect' | 'Chase' | 'Lurk';
type World = {
  playerPos: Vector3;
  enemyPos: Vector3;
  lighterOn: boolean;
  losToPlayer: boolean; // computed via raycast
  noiseLevel: number;
};

export function tick(state: AIState, w: World, dt: number): { state: AIState; target: Vector3 } {
  switch (state) {
    case 'Idle':
    case 'Patrol':
      if (w.losToPlayer && w.lighterOn) return { state: 'Chase', target: w.playerPos };
      if (w.losToPlayer)                return { state: 'Suspect', target: w.playerPos };
      if (w.noiseLevel > 0.6)           return { state: 'Suspect', target: w.playerPos };
      return { state: 'Patrol', target: nextPatrolNode() };
    case 'Suspect':
      if (w.losToPlayer && w.lighterOn) return { state: 'Chase', target: w.playerPos };
      if (suspicionTimer > 5)           return { state: 'Patrol', target: nextPatrolNode() };
      return { state: 'Suspect', target: w.playerPos /* last seen */ };
    case 'Chase':
      if (!w.losToPlayer && lostTimer > 3) return { state: 'Lurk', target: w.playerPos };
      return { state: 'Chase', target: w.playerPos };
    case 'Lurk':
      if (w.losToPlayer) return { state: 'Chase', target: w.playerPos };
      if (lurkTimer > 8) return { state: 'Patrol', target: nextPatrolNode() };
      return { state: 'Lurk', target: w.enemyPos };
  }
}

// canvas/entities/MargaretAI.tsx
export function MargaretAI() {
  const meshRef = useRef<Mesh>(null!);
  const stateRef = useRef<AIState>('Idle');
  const huntActive = useGameStore(s => s.phase === 'hunt');

  useFrame((_, dt) => {
    if (!huntActive) return;
    const world = readWorld(meshRef.current.position);    // raycast LOS, etc.
    const { state, target } = tick(stateRef.current, world, dt);
    stepToward(meshRef.current, target, speedFor(state), dt);
    if (state !== stateRef.current) {
      stateRef.current = state;
      useAIStore.setState({ aiState: state });            // mirror only on transition
    }
  });

  return <mesh ref={meshRef}>...</mesh>;
}
```

### Pattern 5: Lighter as Tension-Driven Reactive Light

**What:** `LighterController` owns a `<spotLight>` (better cone shape than pointLight for a torch), animates `intensity` in `useFrame` using a noise function, and reads `useAIStore.aiState` (or a derived `tension` value) to *amplify* flicker. Battery is a single value in `useGameStore` decremented per second when on.

**When to use:** Any horror torch/flashlight mechanic. The flicker tells the player "something is wrong" without dialogue.

**Trade-offs:**
- Pro: Zero React re-render — all light intensity changes via direct ref mutation in `useFrame`.
- Pro: Trivially extends — same flicker can drive ambient volume swell, post-processing chromatic aberration, etc.
- Con: Drei's `<spotLight>` shadow maps are expensive. For PS1 aesthetic, disable shadows or use baked AO.

**Example:**
```typescript
// canvas/player/LighterController.tsx
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { SpotLight } from 'three';
import { useGameStore } from '@/state/useGameStore';
import { useAIStore } from '@/state/useAIStore';

export function LighterController() {
  const lightRef = useRef<SpotLight>(null!);
  const baseIntensity = 8;

  useFrame(({ camera, clock }, dt) => {
    if (!lightRef.current) return;
    // Position+aim follows camera
    lightRef.current.position.copy(camera.position);
    lightRef.current.target.position
      .copy(camera.position)
      .add(camera.getWorldDirection(new Vector3()));
    lightRef.current.target.updateMatrixWorld();

    // Battery drain (read store directly to avoid subscription)
    const game = useGameStore.getState();
    if (game.lighterOn && game.battery > 0) {
      useGameStore.setState({ battery: Math.max(0, game.battery - dt * 0.01) });
    }

    // Tension → flicker amplitude
    const tension = computeTension(useAIStore.getState(), useGameStore.getState());
    const noise = (Math.sin(clock.elapsedTime * 23) + Math.sin(clock.elapsedTime * 47)) * 0.5;
    const flicker = noise * tension * 0.6;
    lightRef.current.intensity = (game.lighterOn ? baseIntensity : 0) * (1 + flicker) * (game.battery > 0 ? 1 : 0);
  });

  return (
    <spotLight
      ref={lightRef}
      angle={0.5}
      penumbra={0.6}
      distance={12}
      decay={1.8}
      castShadow={false}   // PS1 aesthetic, also perf
      color="#ffd9a0"
    />
  );
}

function computeTension(ai, game): number {
  if (game.phase === 'jumpscare') return 1.0;
  if (ai.aiState === 'Chase')     return 0.9;
  if (ai.aiState === 'Suspect')   return 0.5;
  if (game.phase === 'hunt')      return 0.3;
  return 0.05;  // baseline ambient flicker
}
```

### Pattern 6: Pre-Decoded Asset Manifest (no in-game loading screens)

**What:** On `<StartScreen>` mount, kick off a single `Promise.all` that pre-decodes every `AudioBuffer` and pre-loads every GLTF. Show a progress bar. Only enter the game when ready. Avoids mid-game stutter when Tape 4 first plays.

**When to use:** Always for short, single-session games (≤30 min). Streaming makes sense for open-world; for a 20-min experience, eat the 5–10s upfront load.

**Trade-offs:**
- Pro: Zero hitches mid-experience.
- Con: If asset count balloons, load time grows. Stay under ~60MB total to keep load <10s on broadband.

---

## Data Flow

### Key Data Flows

#### 1. Tape Pickup → Plays Voice → Updates Puzzle State → Subtitles Appear

```
Player aims at TapeItem(id=2)
   │ raycast ≤ 1.5m + click
   ▼
TapeItem.onInteract()
   │
   ├──▶ usePuzzleStore.markCollected('tape-2')
   │
   ├──▶ audioManager.play('tape-2-voice', { bus: 'voice', ducks: ['music','ambient'] })
   │       │
   │       ├──▶ Web Audio: voice plays, music+ambient duck to 15%
   │       │
   │       └──▶ AudioManager writes useAudioStore.currentSubtitle = "Hi, whoever's listening..."
   │                                                    └──▶ <SubtitleOverlay> re-renders
   │
   └──▶ on('ended') → AudioManager restores buses, clears subtitle
```

#### 2. Lighter On → Margaret Sees → Chase → Tension Spike → More Flicker (feedback loop)

```
Player presses [L]
   │
   ▼
useGameStore.toggleLighter()  → lighterOn=true
   │
   ▼ (next frame)
LighterController.useFrame() → spotLight.intensity ramps up
   │
   ▼
MargaretAI.useFrame() → readWorld() includes lighterOn=true
   │
   ▼
fsm.tick() → if losToPlayer → state='Chase'
   │
   ▼ (only on transition)
useAIStore.setState({ aiState: 'Chase' })
   │
   ├──▶ AudioManager.subscribe → onAIStateChange('Chase') → play('chase-stinger') + boost music gain
   │
   └──▶ LighterController.useFrame next tick → computeTension() returns 0.9 → flicker amplitude amplifies
        └──▶ Player sees lighter freaking out → understands "she sees me" without HUD
```

#### 3. Loop Ending: Jumpscare → Reset → Same Scream Plays Again

```
Player turns key in front-door lock
   │
   ▼
DoorLock.onCorrectCombo()
   │
   ├──▶ useGameStore.triggerJumpscare()  → phase='jumpscare'
   │       │
   │       └──▶ AudioManager.subscribe → onPhaseChange → stopAll(), play('scream'), play('jumpscare-stinger')
   │
   ├──▶ <SceneRouter> still on Apt4B for 1.5s (jumpscare freeze frame via post-processing)
   │
   ▼ (after scream ends, ~2s)
useGameStore.resetToCouch()  → phase='wake', loopCount++
   │
   ├──▶ <SceneRouter> unmounts <Apt4B/>, mounts <Apt3B/> fresh
   │       └──▶ All Apt4B refs/listeners cleaned up by React
   │
   ├──▶ usePuzzleStore.reset()  ← (called explicitly by resetToCouch())
   │
   └──▶ AudioManager.onPhaseChange('jumpscare' → 'wake') → stopAll(), play('rain-loop'),
        schedule play('upstairs-scream') after 8s ← THE LOOP
```

#### 4. State Management Subscription Topology

```
┌────────────────────────────────────────────────────────────┐
│                    Zustand Stores (truth)                  │
│  useGameStore   usePuzzleStore   useAudioStore  useAIStore │
└──────┬──────────────┬─────────────────┬──────────────┬─────┘
       │              │                 │              │
       │ subscribe    │ subscribe       │ setState     │ setState
       │              │                 │              │
       ▼              ▼                 ▼              ▼
  AudioManager   PuzzleInputs     SubtitleOverlay  AudioManager
  (vanilla TS)   (DOM React)      (DOM React)     subscribes too
       ▲                                                ▲
       │ getState() (no subscribe)                      │
       │                                                │
  LighterController                                MargaretAI
  (R3F, useFrame)                                  (R3F, useFrame)
```

**Rules:**
- Components inside `<Canvas>` that run every frame **read with `getState()`** (no subscription, no re-render risk) and **write rarely** (only on FSM transitions).
- DOM-side React components **subscribe with selectors** for normal reactive UI.
- AudioManager (singleton) **subscribes with `subscribeWithSelector`** for explicit transition-driven cues.

---

## State Library Decision: Zustand

**Recommendation: Zustand. Use it for everything.**

| Library | Verdict for this game | Why |
|---------|----------------------|-----|
| **Zustand** | ✅ **Use** | Made by pmndrs (R3F authors), the de facto R3F state lib. `getState()` for in-frame reads, `subscribeWithSelector` for cue triggers. |
| Jotai | ❌ Skip | Atomic stores shine when you have lots of unrelated bits of UI state. Your state is *clustered* (game/puzzle/audio/ai) — Zustand stores map cleanly. |
| Valtio | ❌ Skip | Proxy mutation is nice but the React subscription cost makes "60fps mutation" tempting → leads to wasteful re-renders. `useFrame` + refs is the right primitive instead. |
| XState | ❌ Skip (overkill for hackathon) | Right tool for the *concept* (FSM), wrong tool for the *budget*. Linear 6-state phase + small AI FSM = a few `switch` statements. Save the install for v2. |
| Redux / RTK | ❌ Skip | Boilerplate, no benefit at this scale. |

**Why Zustand specifically wins:**
1. Same authors as R3F — no impedance mismatch.
2. `useStore.getState()` lets `useFrame` callbacks read state without subscriptions (critical for perf).
3. `subscribe(selector, fn)` lets the AudioManager react to phase/AI transitions imperatively.
4. Multiple stores naturally enforce boundaries (game vs puzzle vs audio vs ai).
5. Tiny (1.5KB) — won't bloat hackathon bundle.

---

## Audio System Architecture (Deep Dive — 60% of the experience)

Audio is the game. Treat it as a first-class subsystem with its own architecture diagram.

```
                      ┌─────────────────────────────────┐
                      │         AudioContext            │
                      │                                 │
                      │     ┌─────────────────┐         │
                      │     │  master Gain    │ ─────▶ destination (speakers)
                      │     └────────▲────────┘         │
                      │              │                  │
                      │     ┌────────┼─────────┐        │
                      │     │        │         │        │
                      │  ┌──┴──┐ ┌───┴──┐ ┌────┴───┐ ┌──┴───┐
                      │  │music│ │ambnt │ │ voice  │ │ sfx  │  ← 4 bus GainNodes
                      │  │ Gain│ │ Gain │ │  Gain  │ │ Gain │
                      │  └──┬──┘ └───┬──┘ └────┬───┘ └──┬───┘
                      │     │        │         │        │
                      │  ┌──┴────────┴─────────┴────────┴──┐
                      │  │   BufferSourceNodes (per cue)    │
                      │  │   • margarets-theme (loop)       │
                      │  │   • rain-loop (loop)             │
                      │  │   • tape-N-voice (one-shot)      │
                      │  │   • scream (one-shot)            │
                      │  │   • lighter-flick (one-shot)     │
                      │  └──────────────────────────────────┘
                      └─────────────────────────────────┘
                                       ▲
                                       │ play() / stop() / duck()
                                       │
                              ┌────────┴────────┐
                              │  AudioManager   │  ← singleton, vanilla TS
                              │  (this file)    │
                              └────────┬────────┘
                                       │
              ┌────────────────────────┼────────────────────────┐
              │                        │                        │
        useGameStore              useAIStore               UI events
        .subscribe()              .subscribe()             (interactables)
        ('phase changed')        ('aiState changed')      tape pickup, etc.
```

### Cue Categories

| Category | Bus | Loop? | Ducks | Triggered by |
|----------|-----|-------|-------|--------------|
| **Margaret tape voices** (Tape 1-6) | voice | no | music, ambient | TapeItem interaction |
| **Narrator** (intro panels) | voice | no | ambient | IntroPanels component |
| **Margaret's Theme** | music | yes | — | gamePhase === 'hunt' |
| **Margaret humming (in-world)** | ambient | yes (low vol) | — | gamePhase === 'hunt' |
| **Rain loop** | ambient | yes | — | always (until jumpscare) |
| **Building creaks** | ambient | yes (sparse) | — | always |
| **Scream** (signature SFX) | sfx | no | all | wake, jumpscare, loop end |
| **Lighter flick / battery low** | sfx | no | — | LighterController events |
| **Tape hiss between recordings** | sfx | no | — | bookends each tape playback |
| **Sweet Margaret calls player name** | voice | no | music, ambient | random during hunt (>30s gap) |

### Critical Audio Architecture Rules

1. **One AudioContext for the whole app**, instantiated lazily (must be after user gesture — Start button click).
2. **Pre-decode everything** before letting the game start. `decodeAudioData` is async — call it once.
3. **Buses, not per-cue gain**, for ducking. `voice.duck()` ramps `music.gain` down — ducking 6 individual music sources would be a nightmare.
4. **Subtitles are derived from cue metadata, not a parallel system.** `cues.ts` ships the transcript with the audio. AudioManager writes `useAudioStore.currentSubtitle` when a voice cue starts and clears it on `ended`.
5. **The signature scream is one buffer, played in three contexts.** Same `AudioBuffer`, three different trigger sites. This is intentional thematic re-use.
6. **Crossfade, don't cut**, for music layer changes (except jumpscare which deliberately hard-cuts).

---

## AI Architecture (Deep Dive — Margaret's hunt)

### State Machine

```
            ┌────────┐
            │  Idle  │  (gamePhase != 'hunt')
            └───┬────┘
                │ phase becomes 'hunt'
                ▼
       ┌────────────────┐         losToPlayer && lighterOn       ┌────────┐
       │     Patrol     │ ───────────────────────────────────────▶│ Chase  │
       │ (walks nodes)  │                                         │        │
       └────┬───────────┘ ◀────── lostTimer > 3 ────── ┌──────────┴────────┘
            │      ▲                                   │
            │      │ suspicionTimer > 5                ▼
            │      │                              ┌─────────┐
            │  losToPlayer (no light) │           │  Lurk   │  (waits near last seen)
            │   OR noise > threshold  │           └────┬────┘
            ▼      │                                   │
       ┌────────────────┐          losToPlayer + light │
       │    Suspect     │ ─────────────────────────────┘
       │ (investigates) │
       └────────────────┘
```

### Detection Inputs

| Input | Source | Weight |
|-------|--------|--------|
| **Line-of-sight** | Three.js raycaster from Margaret's eye to player position; check obstacles in `Apt4B` walls layer | Hard requirement for Suspect/Chase |
| **Lighter on** | `useGameStore.getState().lighterOn` | Multiplier — turns LOS into immediate Chase |
| **Distance** | Vector3 distance | Modifies LOS sensitivity (close = sees in periphery) |
| **Player speed** | Tracked in PlayerController via velocity | Running adds noise |
| **Recent interactions** | Tape playback, locker click | Add transient noise events (footsteps masked, tapes leak) |

### Patrol Nodes

Hand-authored in `content/patrolNodes.ts`. Just a list of `Vector3` waypoints around the apartment with optional dwell times. Margaret walks node-to-node via simple straight-line `lerp` + obstacle avoidance (raycasting forward + side). **No nav-mesh** — apartment is small, walls are axis-aligned, scope kills.

### Why Not a Behavior Tree?

You have one enemy with five states. A behavior tree library adds 8KB and a learning curve to model what `switch (state)` does in 30 lines. Defer.

---

## Build Order Implications

This is the single most important section for the roadmap.

```
PHASE 1 (Foundations — Days 1-2)         BLOCKS EVERYTHING DOWNSTREAM
├── Project scaffold (Vite + R3F + TS + Zustand)
├── useGameStore (gamePhase FSM with all 6 states stubbed)
├── SceneRouter switching on phase (with empty placeholder scenes)
├── AudioManager singleton + bus structure (no cues yet)
└── ElevenLabs bake script + first 2 voices baked
   │
   │ Why first: every other system reads gamePhase or calls audioManager
   ▼

PHASE 2 (Player + One Scene — Days 2-3)
├── Apt3B scene with couch (cold-open spawn)
├── PlayerController (PointerLock + WASD + drunk sway)
├── LighterController (basic on/off, battery, no flicker yet)
└── Interactable system (raycast pickup with crosshair UI)
   │
   │ Why second: needed to test anything; scene + controls are minimum viable
   ▼

PHASE 3 (Tape Loop — Days 3-4)            CORE GAMEPLAY VERTICAL SLICE
├── Apt4B kitchen scene (spawn + body + Tape 1)
├── usePuzzleStore (tapes set, lock combos)
├── TapeItem component + useTapePlayback hook
├── SubtitleOverlay
├── AudioManager: bake + load all 6 tapes + narrator + scream + rain
├── ComboLockUI (medicine cabinet — first puzzle test)
└── Stairs scene + door transitions
   │
   │ Why third: validates the whole audio→puzzle→state→UI loop on ONE puzzle
   │           If Tape 1 + medicine cabinet works, the rest is content.
   ▼

PHASE 4 (Full Apartment + Puzzle Chain — Days 4-5)
├── Apt4B remaining rooms (bedroom, living, back room, bathroom)
├── All 5 puzzles (medicine cabinet, diary, wall safe, floorboard, lockbox)
├── SymbolOrderUI (Tape 4)
├── Easter-egg dressing (polaroids, freezer, jars)
└── All ambient audio loops + creaks
   │
   ▼

PHASE 5 (Hunt + AI — Days 5-6)
├── useAIStore + MargaretAI FSM (Idle/Patrol/Suspect/Chase/Lurk)
├── Patrol nodes + raycast LOS + lighter detection
├── Trigger: Tape 4 collection + return-to-kitchen → body gone, hunt starts
├── Margaret's Theme + humming on hunt phase
├── Tension-driven lighter flicker amplification
└── Sweet-Margaret name calls (random during hunt)
   │
   │ Why later: AI requires the apartment + puzzles + audio in place to be tunable
   ▼

PHASE 6 (Cinematic Bookends + Loop — Days 6-7)
├── IntroPanels component (comic + narrator)
├── Front door key insertion + jumpscare sequence
├── Loop reset: phase=jumpscare → wake, scene swap, store reset
├── Title card + credits with looped scream
└── StartScreen
   │
   ▼

PHASE 7 (Polish + Demo — Day 7)
├── Post-processing (vertex jitter, grain, scanlines, vignette)
├── Performance pass (shadow toggle, frustum, asset budget)
├── Vercel deploy
├── Demo video capture
└── Bug bash + sound balance pass
```

### Key Build-Order Constraints

- **PuzzleStore must exist before any puzzle component** — otherwise you'll have refactor pain wiring state late.
- **AudioManager must exist before ANY audio cue** — including the start screen. It's foundational.
- **SceneRouter switching on phase from Day 1** — even with empty scenes. The loop ending depends on this working cleanly; building it late is risky.
- **AI comes AFTER the apartment is fully built** — patrol nodes need real geometry to be authored against.
- **The intro and loop ending come last** — they're cinematic and depend on every other system being stable.

---

## Anti-Patterns

### Anti-Pattern 1: Putting Game State in React Context
**What people do:** `<GameContext.Provider value={gameState}>` wrapping the Canvas.
**Why it's wrong:** Any context value change re-renders every consumer. Inside a 3D scene with hundreds of meshes, this is catastrophic. Documented in R3F's "Performance Pitfalls."
**Do this instead:** Zustand stores + selectors. Components subscribe only to slices they care about.

### Anti-Pattern 2: Calling `useState`/`setState` Inside `useFrame`
**What people do:** `useFrame(() => setPos(camera.position))` for "live" position tracking.
**Why it's wrong:** Triggers React reconciliation 60 times per second. Frame rate dies.
**Do this instead:** `useRef` to the underlying Object3D and mutate `.position.copy(...)` directly. Read store with `useStore.getState()` (non-reactive).

### Anti-Pattern 3: Generating ElevenLabs Audio at Runtime
**What people do:** Call the API the first time a tape is played; cache afterwards.
**Why it's wrong:** Network failure mid-demo = silent tape = broken puzzle. Cost per playthrough adds up. Latency makes interactions feel laggy.
**Do this instead:** Bake all voice/music to MP3 at build time via a one-shot script. Commit the MP3s. Demo always works offline.

### Anti-Pattern 4: One Mega-Store
**What people do:** A single `useStore` with `gameState`, `puzzles`, `audio`, `ai`, `player`, `inventory`, etc.
**Why it's wrong:** Any unrelated change triggers selectors of unrelated components. Couples everything.
**Do this instead:** 4 small stores by domain (game, puzzle, audio, ai). Each has clear ownership. Cross-store derived state lives in `selectors.ts`.

### Anti-Pattern 5: Music as `<audio>` Element
**What people do:** Drop in HTML `<audio>` tags for ambient and music.
**Why it's wrong:** No ducking, no precise scheduling, no crossfade, no positional. Loops have audible gaps. Browser inconsistency.
**Do this instead:** Web Audio API via AudioManager. The investment pays off the first time you need to duck music under a voice line — which is constantly.

### Anti-Pattern 6: AI Subscribed to Player Position via React State
**What people do:** PlayerController writes `useStore.setState({ playerPos })` every frame; AI subscribes.
**Why it's wrong:** 60 store writes per frame + cascading re-renders.
**Do this instead:** Both player and AI hold refs. AI reads `playerRef.current.position` directly in its own `useFrame`. State is mirrored only on meaningful transitions.

---

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| **ElevenLabs TTS** | Build-time script, MP3 → `/public/audio/voice/` | Use `@elevenlabs/elevenlabs-js` Node SDK. Set `outputFormat: 'mp3_44100_128'` for size/quality balance. |
| **ElevenLabs Music API** | Same — bake `margarets-theme.mp3` once | Single track, ~2-3 min loopable |
| **Sketchfab / Poly Haven** | Download GLB/HDRI to `/public/models/` | Verify CC-BY/CC0 license. Decimate to <2k tris per prop for PS1 look + perf. |
| **Vercel** | Static deploy from Vite build output | No serverless functions needed (all audio pre-baked). |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| **DOM ↔ Canvas** | Both read same Zustand stores | Never pass props across the Canvas boundary (R3F creates a separate React root). |
| **Canvas ↔ AudioManager** | Imperative function calls (`audioManager.play(...)`); reads via store | AudioManager is NOT a React component. |
| **Player ↔ AI** | Refs (direct) for position; store for `lighterOn` flag | High-frequency reads via ref, infrequent state via store. |
| **Scene ↔ Scene** | `useGameStore.advanceTo(...)` triggers SceneRouter swap | Old scene unmounts cleanly (React handles cleanup of refs/listeners). |
| **Puzzle UI (DOM) ↔ Locker (Canvas)** | Locker dispatches "open puzzle" → DOM PuzzleInputs renders modal → on solve, `usePuzzleStore.unlock(id)` | DOM modal pauses pointer lock; resumes on close. |

---

## Scaling Considerations

(Hackathon scope — this section is "what breaks first if you over-build")

| Scale | Adjustments |
|-------|-------------|
| **Hackathon ship (~20 min playthrough)** | Ship as-is. Pre-load everything, single AudioContext, single AI. |
| **If you add a 2nd enemy or floor** | Replace hand-authored patrol nodes with a simple nav mesh (e.g., yuka.js) before adding a 3rd enemy. |
| **If you add procedural narrative** | Then ElevenLabs runtime calls become viable. Add a queue + retry wrapper around the SDK. |

### First Bottleneck

**Asset size.** 6 tapes × ~30s × 128kbps + theme + ambient = ~10MB audio. Plus models and textures, easily 50MB+. Browsers stall on initial load. Mitigate: aggressive MP3 compression (96kbps for ambient is fine), GLB Draco compression, lazy-load Apt4B assets after Apt3B is rendered.

### Second Bottleneck

**Shadow maps + post-processing.** PS1 aesthetic doesn't need real-time shadows. Disable `castShadow` everywhere. Bake AO into textures (Sketchfab models often ship with this). Use `postprocessing` library effects sparingly — vertex jitter + grain only.

---

## Sources

- [R3F Performance Pitfalls (official)](https://r3f.docs.pmnd.rs/advanced/pitfalls)
- [State management with R3F without performance issues (three.js forum)](https://discourse.threejs.org/t/how-to-use-state-management-with-react-three-fiber-without-performance-issues/61223)
- [Zustand getting-started comparison docs](https://github.com/pmndrs/zustand/blob/main/docs/getting-started/comparison.md)
- [Drei PositionalAudio docs](https://drei.docs.pmnd.rs/abstractions/positional-audio)
- [Dynamic Music in Games using WebAudio (cschnack.de)](https://cschnack.de/blog/2020/webaudio/)
- [MDN — Audio for Web Games](https://developer.mozilla.org/en-US/docs/Games/Techniques/Audio_for_Web_Games)
- [MDN — Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [react-three-fiber horror FPS concept "thistle" (community)](https://discourse.threejs.org/t/react-three-fiber-horror-fps-concept-thistle/41686)
- [ElevenLabs official JS SDK](https://github.com/elevenlabs/elevenlabs-js)
- [Wayline — Simple Enemy AI in Unity with FSM (FSM patterns are engine-agnostic)](https://www.wayline.io/blog/unity-enemy-ai-finite-state-machine)
- [XState vs Zustand comparison (Medium)](https://medium.com/design-bootcamp/cracking-the-react-state-puzzle-redux-vs-zustand-vs-xstate-663ca95fa092)
- [State of React State Management 2026 (PkgPulse)](https://www.pkgpulse.com/blog/state-of-react-state-management-2026)

---
*Architecture research for: browser-based first-person 3D horror game (R3F + ElevenLabs)*
*Researched: 2026-04-26*
