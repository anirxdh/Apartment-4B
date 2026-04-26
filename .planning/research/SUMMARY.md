# Research Summary: Apartment 4B

**Project:** Apartment 4B (browser-based first-person 3D horror mystery game, ElevenHacks hackathon)
**Researched:** 2026-04-26
**Confidence:** HIGH

## Executive Summary

Apartment 4B is a 15–20 minute first-person horror mystery built in React Three Fiber and powered end-to-end by ElevenLabs. Across all four research dimensions a single pattern dominates: **the game's success hinges on audio quality and ruthless scope discipline, not on engineering sophistication.** Iron Lung, Anatomy, and Faith all shipped tighter feature sets than what is tempting to build, and they out-scared games with 10× the budget.

Recommended approach: **Vite + R3F + TypeScript + Zustand + Web Audio API + pre-baked ElevenLabs MP3s**, scaffolded from `wass08/r3f-vite-starter` with `ecctrl` for the capsule controller, `@react-three/postprocessing` for the PS1 stack, and a vanilla-TS `AudioManager` singleton owning the bus graph (music / ambient / voice / sfx) with ducking. Margaret's voice clone is one Instant-Voice-Clone with three voice-setting presets (scared / real / sweet); generation happens in a one-shot Node script, MP3s commit to `/public/audio/`, and runtime never calls the ElevenLabs API.

## Cross-Cutting Findings (where 2+ dimensions agree)

| Finding | Sources | Implication |
|---|---|---|
| Pre-bake ALL ElevenLabs audio at build time; never call the API at runtime | STACK, ARCHITECTURE, PITFALLS | `scripts/generate-audio.ts` + committed MP3s. Removes #1 demo-day failure mode. |
| One AudioManager singleton (vanilla TS) with 4 buses + ducking, instantiated on first user gesture | STACK, ARCHITECTURE, PITFALLS | Foundational; must exist before any audio cue. Solves autoplay, ducking, ambient persistence. |
| Zustand for state, split into 4 narrow stores (game/puzzle/audio/ai), `getState()` in `useFrame` | STACK, ARCHITECTURE, PITFALLS | Avoids React Context re-render storms inside Canvas. |
| One shadow-casting light total (the lighter); everything else fakes it | STACK, ARCHITECTURE, PITFALLS | Project rule: no second shadow caster, ever. |
| Margaret AI is a 5-state vanilla FSM with hardcoded patrol nodes — no NavMesh, no behavior tree | FEATURES, ARCHITECTURE, PITFALLS | One day of work, max. The horror is the audio cue, not the geometry. |
| The loop ending must be undeniably identical to the cold open | FEATURES, ARCHITECTURE, PITFALLS | Build wake camera state as reusable `wakeOnCouch(loopCount)` from Day 1. |
| PS1 aesthetic = vertex jitter + nearest-neighbor textures + low render res + 5-effect post chain | STACK, ARCHITECTURE, PITFALLS | Lift from Codrops PS1 jitter article. |
| Subtitles are mandatory (viral video viewers watch muted) | FEATURES, ARCHITECTURE, PITFALLS | Critical for video impact. |
| Hard split between DOM and Canvas; cross only via Zustand | ARCHITECTURE, STACK | `canvas/` and `ui/` walled off. |
| Demo video is the deliverable, not the game | FEATURES, PITFALLS, PROJECT.md | Scratch cut Day 4, final cut Day 6, Day 7 = buffer. |
| Cut anything not on the viral video beat sheet | FEATURES, PROJECT.md, PITFALLS | Combat, inventory, save, settings, sprint, mini-map — all already cut. |

## The 7 Most Critical Decisions

1. **Pre-bake all ElevenLabs audio via a Node script; runtime is offline.** Build `scripts/generate-audio.ts` in Phase 1; commit MP3s to `/public/audio/`. No serverless functions, no API key in client.
2. **Vite + R3F starter (`wass08/r3f-vite-starter`), not Next.js, not from-scratch.** Use `ecctrl` capsule controller; do not hand-roll first-person controls.
3. **One AudioContext + AudioManager singleton instantiated on the "Click to Enter" gesture.** Solves autoplay, ducking, loop persistence, API-key safety simultaneously.
4. **Margaret = one Instant Voice Clone with three `voiceSettings` presets, Eleven Multilingual v2 (NOT Flash), stability 25–40%, similarity 70–80%.** Three registers (Scared / Real / Sweet) must sound *audibly distinct*. Generate 3 takes per tape, pick the chilling one.
5. **Zustand split into 4 narrow stores** (`useGameStore`, `usePuzzleStore`, `useAudioStore`, `useAIStore`). Top-level FSM is `gamePhase: 'intro' | 'wake' | 'explore' | 'hunt' | 'jumpscare' | 'loop'`.
6. **Margaret AI is one scripted patrol path + one detection rule** (lighter on + same room ≥2s → chase). Hard time-box: 1 day. No NavMesh, no behavior tree.
7. **The loop ending is a reusable `wakeOnCouch(loopCount)` function** called by Phase 2 (Act 2 wake) AND Phase 6 (Act 6 ending), with bit-identical scream audio and force-framed clock-tilt.

## Suggested Phase Structure (8 phases)

| # | Name | Days | Delivers | Critical For |
|---|------|------|----------|--------------|
| 0 | Setup & Schedule | 0.5 | Repo forked, Vercel linked, API key gitignored, demo-video schedule on the wall | Avoiding day-7 panic |
| 1 | Foundations & Audio Spine | 1–2 | Vite+R3F scaffold, 4 Zustand stores, SceneRouter, "Click to Enter" gate, AudioManager with 4 buses+ducking, `scripts/generate-audio.ts`, asset preloader, PointerLockControls wrapper | Everything reads `gamePhase` or calls `audioManager` |
| 2 | Player + First Scene | 1–2 | Apt3B with couch + reusable `wakeOnCouch()` (Phase 6 reuses), `ecctrl` PlayerController, drunk-sway, LighterController with single `<spotLight>`, InteractableHotspot base | Pixel-identical loop framing |
| 3 | Voice Direction & Tape Generation (parallel to Phase 2) | 1–2 | Margaret IVC clone, 3 voice presets locked, all 6 tape scripts rewritten "for the ear", narrator + 4 cold-open lines baked, Margaret's Theme via Music API, scream + lighter flick + door slam SFX | Audio quality = game success |
| 4 | Tape Loop Vertical Slice | 1–2 | Apt4B kitchen (body + Tape 1 + locked door), Stairs scene + transitions, TapeItem + `useTapePlayback`, SubtitleOverlay, ComboLockUI, footsteps + spatial ambient | Validates end-to-end loop on ONE puzzle |
| 5 | Full Apartment + Puzzles + Ambient | 2 | Remaining rooms (bedroom, living, back, bathroom), all 5 puzzles in chain, SymbolOrderUI, easter eggs (BTK polaroids, Dahmer freezer, etc.), body-disappears trigger | Content scaling, easter-egg polish |
| 6 | Hunt AI + Loop Ending **(highest stakes)** | 1–2 | MargaretAI FSM (Idle/Patrol/Suspect/Chase/Lurk), patrol nodes, lighter detection, hunt phase trigger, tension-driven flicker, jumpscare, loop reset using `wakeOnCouch()`, force-framed clock tilt, IntroPanels, title card | Viral payoff |
| 7 | PS1 Polish + Demo Recording + Submission | 1 | Vertex jitter, low-res render target, NearestFilter, post-process stack, perf pass, Safari smoke test, Vercel `--prod`, **60-sec demo video**, Devpost submission | Actual deliverable |

**Phase ordering rationale:**
- Phase 1 must precede everything (every system reads `gamePhase` or calls `audioManager`)
- Phase 3 runs parallel with Phase 2 (creative iteration latency; locked end Day 4)
- Phase 4 (vertical slice) precedes Phase 5 (refactor cost on 1 puzzle << 5 puzzles)
- Phase 5 precedes Phase 6 (patrol nodes need real geometry)
- Phase 6 precedes Phase 7 (loop ending is content, not polish)

## Critical Risks Ranked by Severity

| Rank | Risk | Severity | Phase | Prevention |
|---|---|---|---|---|
| 1 | Browser autoplay blocks cold open | CRITICAL | 1 | Click-to-Enter gate + `audioContext.resume()` + silent-buffer iOS unlock |
| 2 | Margaret voice clone uncanny valley | CRITICAL | 3 | Stability 25–40%, three distinct configs, scripts for the ear, A/B 3 takes |
| 3 | Demo video left for last day | CRITICAL | 0/7 | Scratch cut Day 4, final cut Day 6, Day 7 buffer |
| 4 | Multiple shadow point lights tank FPS | CRITICAL | 2 | Project rule: ONE shadow caster; shadow-mapSize ≤1024; BasicShadowMap |
| 5 | ElevenLabs called at runtime | CRITICAL | 1 | Bake-script architecture; no `await elevenlabs.*` outside `scripts/` |
| 6 | R3F memory leaks (audio + GLTF) | HIGH | 1+4 | Single global AudioManager; `useGLTF.preload`; memoize materials |
| 7 | PointerLockControls breaks on ESC spam | HIGH | 1 | try/catch + 1.5s debounce + pause overlay |
| 8 | Margaret AI overscoped | HIGH | 6 | Hard 1-day cap; scripted patrol + one rule; no NavMesh |
| 9 | Loop ending falls flat / reads as bug | HIGH | 6 | Identical scream buffer; force-framed clock tilt; one deliberate "wrongness" |
| 10 | Audio polish left for last day | HIGH | 1+7 | All ElevenLabs assets locked end Day 4; ducking from Day 1 |

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | All versions verified against npm/official docs in April 2026 |
| Features | HIGH | Multi-source corroboration across Iron Lung, Anatomy, Faith, Mortuary, Crow Country, Puppet Combo |
| Architecture | HIGH | Zustand/R3F/Web Audio patterns are pmndrs-blessed and battle-tested |
| Pitfalls | HIGH | All 21 pitfalls cite specific sources with concrete prevention + recovery |

**Overall: HIGH.** The four research streams are mutually consistent.

### Open Items (resolve in-phase)
- Tape playback UI form factor (diegetic vs HUD) — 1-hour spike in Phase 4; default to HUD overlay
- Loop count (1 vs 2) — ship 1 for demo cut; add 2nd if Day 7 buffer
- Margaret AI patrol node count (8–12) — author after Phase 5 rooms exist
- PS1 vertex-jitter level — tune live in Leva during Phase 7

## Sources
- /Users/anirudh/Desktop/zedhack/.planning/research/STACK.md
- /Users/anirudh/Desktop/zedhack/.planning/research/FEATURES.md
- /Users/anirudh/Desktop/zedhack/.planning/research/ARCHITECTURE.md
- /Users/anirudh/Desktop/zedhack/.planning/research/PITFALLS.md
- /Users/anirudh/Desktop/zedhack/docs/superpowers/specs/2026-04-26-apartment-4b-design.md
- /Users/anirudh/Desktop/zedhack/.planning/PROJECT.md
