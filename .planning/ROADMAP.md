# Roadmap: Apartment 4B

## Overview

Apartment 4B is a ~1-week ElevenHacks build of a 15–20 minute first-person lo-fi horror mystery in the browser. The roadmap follows the research-derived 8-phase structure (Phase 0 through Phase 7), front-loading the audio spine and the "Click to Enter" autoplay gate, validating the entire tape→puzzle→state→audio loop on a single vertical slice (Phase 4) before scaling to the full apartment, and reserving a dedicated final phase for PS1 polish, Vercel deploy, the 60-second viral demo video, and Devpost submission. Coarse granularity per `config.json` — 8 phases is at the upper edge but every phase delivers a coherent verifiable capability; collapsing further would couple incompatible concerns (e.g., AI ↔ polish, voice gen ↔ scenes).

**Parallel execution note:** Per research and `config.json` (`parallelization: true`), **Phase 3 (Voice Direction & Tape Generation) is designed to run in parallel with Phase 2 (Player + First Scene)**. Voice cloning, script-for-the-ear iteration, A/B take selection, and Music API generation have creative-iteration latency that doesn't compete with the engineering work in Phase 2. All ElevenLabs assets must be locked by end of Day 4 regardless. Phases 0, 1, 4, 5, 6, 7 are sequential.

## Phases

**Phase Numbering:**
- Integer phases (0, 1, 2, 3, 4, 5, 6, 7): Planned milestone work
- Decimal phases (e.g., 2.1): Urgent insertions (marked with INSERTED)

- [ ] **Phase 0: Setup & Schedule** - Repo forked, Vercel linked, API key gitignored, demo-video schedule pinned
- [ ] **Phase 1: Foundations & Audio Spine** - Vite+R3F scaffold, 4 Zustand stores, AudioManager singleton, "Click to Enter" gate, ElevenLabs bake script
- [ ] **Phase 2: Player + First Scene** - Apt3B couch, `wakeOnCouch()` reusable, `ecctrl` controller, drunk-sway, lighter, interactable base
- [ ] **Phase 3: Voice Direction & Tape Generation** *(parallel with Phase 2)* - Margaret IVC clone with 3 registers, all 6 tape scripts + audio, narrator, Margaret's Theme, signature SFX
- [ ] **Phase 4: Tape Loop Vertical Slice** - Apt4B kitchen + Stairs, Tape 1 pickup→playback→subtitles→puzzle (medicine cabinet) end-to-end loop validated
- [ ] **Phase 5: Full Apartment + Puzzles + Easter Eggs** - Remaining 4 rooms, all 5 puzzles wired, body-disappears trigger, easter-egg dressing, spatial ambient
- [ ] **Phase 6: Hunt AI + Loop Ending** - Margaret FSM (Idle/Patrol/Suspect/Chase/Lurk), tension-driven flicker, comic intro, jumpscare, pixel-identical loop reset
- [ ] **Phase 7: PS1 Polish + Demo Recording + Submission** - Post-process stack, perf pass, Vercel deploy, 60-sec viral video, Devpost submission

## Phase Details

### Phase 0: Setup & Schedule
**Goal**: Project repo, deploy pipeline, API key safety, and demo-video timeline are locked in before any code is written, so the team never panics on Day 7.
**Depends on**: Nothing (first phase)
**Requirements**: (none — preparatory; coverage begins Phase 1)
**Success Criteria** (what must be TRUE):
  1. Git repo exists forked from `wass08/r3f-vite-starter` with `.env` and `voice-samples/` in `.gitignore`
  2. Vercel project is linked to the repo and a placeholder deploy is reachable at a public URL
  3. ELEVENLABS_API_KEY is set in local `.env` and Vercel project env (never committed)
  4. Demo-video schedule is documented: scratch cut Day 4, final cut Day 6, submit ≥12h before deadline
**Plans**: TBD

### Phase 1: Foundations & Audio Spine
**Goal**: Every downstream system can read `gamePhase`, call `audioManager`, and trust that audio assets are pre-baked and play on first user gesture without autoplay failures.
**Depends on**: Phase 0
**Requirements**: INFRA-01, INFRA-02, AUDIO-10
**Success Criteria** (what must be TRUE):
  1. Vite + R3F + TypeScript app boots locally with `ecctrl`, `@react-three/postprocessing`, and Zustand installed and importable
  2. Four narrow Zustand stores exist (`useGameStore`, `usePuzzleStore`, `useAudioStore`, `useAIStore`) with the top-level `gamePhase` FSM stubbed for all 6 states
  3. AudioManager singleton instantiates on the "Click to Enter" gesture, `audioContext.state === 'running'` after click, and a test buffer plays through the voice/music/ambient/sfx bus graph with ducking working
  4. `scripts/generate-audio.ts` exists, takes scripts from `content/narrative.ts`, and writes MP3s to `/public/audio/` — confirmed by baking one throwaway test line end-to-end
  5. Zero `api.elevenlabs.io` requests appear in the browser network tab during runtime
**Plans**: TBD

### Phase 2: Player + First Scene
**Goal**: Player wakes on the couch in Apt3B, can look/walk/toggle the lighter, and the wake-on-couch sequence is implemented as a reusable function so the Phase 6 loop ending is pixel-identical by construction.
**Depends on**: Phase 1
**Requirements**: GAME-01, GAME-02, GAME-03, GAME-05, GAME-06, VIS-02, VIS-04
**Success Criteria** (what must be TRUE):
  1. Player can mouse-look + WASD around Apt3B with no acceleration drift, and ESC opens a Resume/Restart pause overlay that survives 5 rapid re-locks without breaking
  2. Lighter toggles on/off as the only shadow-casting light in the scene with a basic perlin flicker
  3. Hovering an interactable shows an "[E] ..." prompt and a confident "APARTMENT 4B / Press any key / Headphones recommended" start screen displays before gameplay
  4. Drunk-sway camera is visibly active in the Act 2 wake (and ready for Act 6 reuse)
  5. `wakeOnCouch(loopCount)` is a single function callable from both Act 2 and Act 6 with bit-identical camera state, FOV, and trigger order
**Plans**: TBD

### Phase 3: Voice Direction & Tape Generation
**Goal**: All character voice, music, and signature SFX are generated, A/B'd, and locked as committed MP3s by end of Day 4 — the audio spine the rest of the game hangs on.
**Depends on**: Phase 1 (bake script + AudioManager) — **runs parallel with Phase 2**
**Requirements**: AUDIO-01, AUDIO-02, AUDIO-03, CONT-03
**Success Criteria** (what must be TRUE):
  1. One Margaret Instant Voice Clone exists in three voice-setting presets (Scared / Real / Sweet) that a fresh listener can tell apart in a blind A/B test
  2. All 6 tape scripts are written "for the ear" (fragments, ellipses, [sigh] markers) and the corresponding MP3s are committed under `/public/audio/tapes/`
  3. Narrator voice for the cold-open monologue is baked and committed under `/public/audio/narrator/`
  4. Margaret's Theme (ElevenLabs Music API, ≥60s loopable) is locked and committed under `/public/audio/music/`
  5. Signature SFX bank (scream, lighter flick, door slam, tape hiss) is committed under `/public/audio/sfx/` with the scream as the single buffer reused in Act 2 wake AND Act 6 loop
**Plans**: TBD

### Phase 4: Tape Loop Vertical Slice
**Goal**: One full end-to-end gameplay loop works on one puzzle — pickup → tape playback with ducking + subtitles → unlock — proving the architecture before scaling content.
**Depends on**: Phase 1, Phase 2, Phase 3 (needs Tape 1 audio)
**Requirements**: AUDIO-04, AUDIO-06, AUDIO-08, AUDIO-09, GAME-04, VIS-05
**Success Criteria** (what must be TRUE):
  1. Player can walk Apt3B → Stairs → Apt4B kitchen with CSS fade-to-black scene transitions and no asset pop-in
  2. Picking up Tape 1 produces audible + visual pickup feedback, then plays the voice cue with ambient bus ducking ~12 dB and frame-accurate subtitles
  3. Footstep audio plays in time with player walking velocity
  4. Solving the medicine cabinet puzzle (combo 0314 derived from Tape 1 clue) opens it via a working ComboLockUI
**Plans**: TBD

### Phase 5: Full Apartment + Puzzles + Easter Eggs
**Goal**: All five rooms of Apt4B are built, all five puzzles in the chain are wired and solvable from tape clues, the body-disappears reveal lands, and easter-egg dressing rewards lighter-cone exploration.
**Depends on**: Phase 4
**Requirements**: GAME-07, CONT-01, CONT-02, AUDIO-07, VIS-06, VIS-08
**Success Criteria** (what must be TRUE):
  1. Apt3B (couch+door), Stairs, and Apt4B (kitchen, bedroom, living room, back room, bathroom) are built and connected as one navigable space
  2. Player can solve the full 5-puzzle chain (medicine cabinet 0314 → diary LEROY → wall safe symbols → floorboard letters → final lockbox) and obtain the front-door key
  3. After Tape 4 is collected, returning to the kitchen renders Margaret's body as removed — silently, no fanfare
  4. Spatial 3D ambient (rain through windows, building creaks) is audible and directional throughout the apartment
  5. The easter-egg references (BTK polaroids, Dahmer freezer, Ed Gein jars, Belle Gunness "Suitors" tape, Jack the Ripper letter) are visible in the lighter cone but never spotlit on the critical path
**Plans**: TBD

### Phase 6: Hunt AI + Loop Ending
**Goal**: The body-gone trigger fires the hunt, Margaret patrols and chases on lighter detection, the cold-open intro panels frame the game, and the loop ending lands as undeniably the same opening — the highest-stakes phase.
**Depends on**: Phase 5
**Requirements**: GAME-08, AUDIO-05, VIS-01, VIS-07
**Success Criteria** (what must be TRUE):
  1. Margaret AI patrols a fixed waypoint path during the hunt phase and transitions to Chase when the lighter has been on in the same room for ≥2 seconds
  2. Margaret's humming plays as 3D positional audio attached to her position; tension-driven lighter flicker amplifies as her detection level rises
  3. Cold open shows ≥4 comic-style panels with Ken Burns zoom, fade transitions, and synced narrator audio
  4. Turning the front-door key triggers the jumpscare, then a force-framed cut to the player's couch with the wall clock at 2:47 AM and the same scream buffer from Act 2 — pixel-identical framing via the reused `wakeOnCouch()`
  5. A fresh playtester recognizes the loop ("oh shit") without prompting and without explanatory text
**Plans**: TBD

### Phase 7: PS1 Polish + Demo Recording + Submission
**Goal**: The PS1 aesthetic is locked in, performance is judged-laptop-safe, the game is publicly deployed, the 60-second viral demo video is recorded and edited, and Devpost is submitted with hours to spare.
**Depends on**: Phase 6
**Requirements**: VIS-03, INFRA-03, DEL-01, DEL-02, DEL-03
**Success Criteria** (what must be TRUE):
  1. PS1 post-process pipeline (vertex jitter, scanlines, vignette, film grain, exponential fog) is applied and tape labels / lock digits remain legible at 720p
  2. Game runs in modern desktop Chrome at ≥30 FPS on integrated GPU through a full playthrough with stable `renderer.info.memory`
  3. Public Vercel demo URL is reachable, opens correctly in Incognito Chrome, and a Safari warning is shown if the user is not on Chrome
  4. 60-second demo video is recorded per the design-spec beat sheet, edited, and tagged `#ElevenHacks @zeddotdev @elevenlabsio`
  5. Devpost submission is filed ≥12 hours before the deadline with title, description, video, and public URL attached
**Plans**: TBD

## Progress

**Execution Order:**
Phases execute in numeric order: 0 → 1 → (2 ‖ 3) → 4 → 5 → 6 → 7. Phase 3 may run in parallel with Phase 2.

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 0. Setup & Schedule | 0/TBD | Not started | - |
| 1. Foundations & Audio Spine | 0/TBD | Not started | - |
| 2. Player + First Scene | 0/TBD | Not started | - |
| 3. Voice Direction & Tape Generation | 0/TBD | Not started | - |
| 4. Tape Loop Vertical Slice | 0/TBD | Not started | - |
| 5. Full Apartment + Puzzles + Easter Eggs | 0/TBD | Not started | - |
| 6. Hunt AI + Loop Ending | 0/TBD | Not started | - |
| 7. PS1 Polish + Demo Recording + Submission | 0/TBD | Not started | - |

---
*Roadmap created: 2026-04-26*
*Granularity: coarse (8 phases — at the upper edge; further compression would couple incompatible concerns)*
*Coverage: 31/31 v1 requirements mapped*
