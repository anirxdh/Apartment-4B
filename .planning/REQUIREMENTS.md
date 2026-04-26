# Requirements: Apartment 4B

**Defined:** 2026-04-26
**Core Value:** Audio IS the game. Every meaningful beat of fear, bonding, and betrayal lands through ElevenLabs-generated voice.

## v1 Requirements

### Gameplay

- [ ] **GAME-01**: Player can navigate first-person with mouse-look + WASD without acceleration drift
- [ ] **GAME-02**: Player can toggle a lighter that emits a single dynamic point-light with tension-based flicker
- [ ] **GAME-03**: Player sees an interact prompt ("[E] Pick up tape") on hover over interactable objects
- [ ] **GAME-04**: Player gets visual + audible pickup feedback when collecting a tape
- [ ] **GAME-05**: Player can pause with ESC and choose Resume or Restart
- [ ] **GAME-06**: Camera applies drunk-sway in Act 2 (wake) and Act 6 (loop wake) for character feel
- [ ] **GAME-07**: Player can solve the 5-puzzle chain (medicine cabinet 0314 → diary LEROY → wall safe symbols → floorboard letters → final lockbox) to obtain the front door key
- [ ] **GAME-08**: Margaret AI patrols a fixed path and chases the player when the lighter is on in the same room for ≥2 seconds

### Audio

- [ ] **AUDIO-01**: Margaret's voice is generated via one ElevenLabs IVC clone in three emotional registers (Scared, Real, Sweet) audibly distinct from each other
- [ ] **AUDIO-02**: A separate ElevenLabs narrator voice reads the cold-open monologue panels
- [ ] **AUDIO-03**: "Margaret's Theme" (ElevenLabs Music API) fades in when the body-disappears trigger fires and loops at low volume through Act 6
- [ ] **AUDIO-04**: Player can collect and play 6 audio tapes containing puzzle clues; each tape ducks ambient audio while playing
- [ ] **AUDIO-05**: Margaret's humming plays as 3D positional audio attached to her position during the hunt
- [ ] **AUDIO-06**: Audio ducking ramps the ambient bus down by ~12 dB during voice-cue playback
- [ ] **AUDIO-07**: Spatial 3D positional audio is used for in-world ambience (rain through windows, building creaks)
- [ ] **AUDIO-08**: Footstep audio plays in time with player walking velocity
- [ ] **AUDIO-09**: Always-on subtitles render frame-accurate to voice cue timing
- [ ] **AUDIO-10**: A "Click to Enter" gate calls `audioContext.resume()` and unlocks audio before any cue can play (browser autoplay safe)

### Visual

- [ ] **VIS-01**: Cold-open shows ≥4 comic-style panels with Ken Burns zoom and fade transitions, synced to narrator audio
- [ ] **VIS-02**: The lighter is the only shadow-casting light in the scene
- [ ] **VIS-03**: PS1 lo-fi post-process pipeline applied (vertex jitter, scanlines, vignette, film grain, exponential fog)
- [ ] **VIS-04**: A single confident start screen displays "APARTMENT 4B / Press any key / Headphones recommended"
- [ ] **VIS-05**: CSS fade-to-black transitions between Act/scene changes
- [ ] **VIS-06**: After Tape 4 is collected, returning to the kitchen renders Margaret's body as removed (mid-game reveal)
- [ ] **VIS-07**: After the jumpscare, the screen cuts to black, then fades into the player's apartment with the wall clock at 2:47 AM and the same scream from Act 2 — pixel-identical framing to the cold-open wake
- [ ] **VIS-08**: Apartment dressing includes the easter-egg references (BTK polaroid wall, Dahmer freezer, Ed Gein jars, Belle Gunness "Suitors" tape, Jack the Ripper letter) visible in the lighter cone

### Content

- [ ] **CONT-01**: Three environments are built and connected: Apartment 3B (couch + door), Stairs, Apartment 4B (5 rooms)
- [ ] **CONT-02**: 5 lockable containers / puzzle objects are placed in correct rooms and wired to puzzle state
- [ ] **CONT-03**: All 6 tape scripts are written for the ear (sentence fragments, ellipses) and recorded with the appropriate emotional preset

### Infrastructure

- [ ] **INFRA-01**: Vite + React Three Fiber + TypeScript project scaffolded (forked from a starter), with `ecctrl` controller, `@react-three/postprocessing`, Zustand
- [ ] **INFRA-02**: All ElevenLabs assets pre-baked at build time via `scripts/generate-audio.ts`; no runtime API calls; MP3s committed to `/public/audio/`
- [ ] **INFRA-03**: Game runs in modern desktop Chrome at ≥30 FPS on integrated GPU

### Deliverables

- [ ] **DEL-01**: Public Vercel demo URL deployed and reachable
- [ ] **DEL-02**: 60-second viral demo video produced per design spec beat sheet, tagged #ElevenHacks @zeddotdev @elevenlabsio
- [ ] **DEL-03**: Devpost submission filed ≥12 hours before deadline

## v2 Requirements (deferred)

### Replay & Polish

- **V2-01**: Second loop on game restart (1 → 2 loops)
- **V2-02**: Achievement / collectibles tracker for easter eggs found
- **V2-03**: Mobile/touch control adaptation
- **V2-04**: Settings menu with audio sliders + sensitivity
- **V2-05**: Multiple endings (good/bad branching)

## Out of Scope

| Feature | Reason |
|---------|--------|
| Combat / weapons | Powerlessness IS the horror; combat dilutes it |
| Inventory system / item-combine UI | Lighter always equipped; tapes auto-play; keys auto-use |
| Save / load system | 15-20 min linear playthrough; no save needed |
| Settings menu (volume, graphics, sensitivity) | Adds engineer-feel UI that breaks the auteur tone |
| Multiple endings | One loop ending hits 10× harder than three branched |
| Real-time TTS personalization with player name | API risk + caching fragmentation; loop ending replaces |
| Stamina / sprint | Adds meter and balancing pain; one walk speed |
| Mini-map / compass | Kills the lighter's purpose (limited vision IS the gameplay) |
| Tape rewind / fast-forward UI | Adds tape-management screen |
| Detailed Margaret animations (full mocap) | One walk + idle + lunge is sufficient with PS1 jitter |
| Multiple lighting sources / flashlight upgrade | Lighter IS the game |
| Item examination / 360° rotate-to-inspect | Right-click zoom is sufficient |
| Achievements / collectibles counter | Linear narrative; loop ending is the replay hook |
| Second Margaret form / monster transformation | The horror is she's the SAME woman |
| Mobile / touch controls | Desktop-only; demo video plays on phones |
| Tutorial overlay / pop-up hints | Drunk-sway is the movement tutorial; visible tape is pickup tutorial |
| Battery UI for lighter (HUD %) | Flicker behavior alone communicates tension |
| Tape 7 (extended Margaret backstory) | Folded into Tape 6 |
| Hallways / lobby / other apartments | The cramped 2-apartment scope IS the dread |
| Difficulty modes | Difficulty modes require balancing TWO games |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| INFRA-01 | Phase 1 | Pending |
| INFRA-02 | Phase 1 | Pending |
| AUDIO-10 | Phase 1 | Pending |
| GAME-01 | Phase 2 | Pending |
| GAME-02 | Phase 2 | Pending |
| GAME-03 | Phase 2 | Pending |
| GAME-05 | Phase 2 | Pending |
| GAME-06 | Phase 2 | Pending |
| VIS-02 | Phase 2 | Pending |
| VIS-04 | Phase 2 | Pending |
| AUDIO-01 | Phase 3 | Pending |
| AUDIO-02 | Phase 3 | Pending |
| AUDIO-03 | Phase 3 | Pending |
| CONT-03 | Phase 3 | Pending |
| GAME-04 | Phase 4 | Pending |
| AUDIO-04 | Phase 4 | Pending |
| AUDIO-06 | Phase 4 | Pending |
| AUDIO-08 | Phase 4 | Pending |
| AUDIO-09 | Phase 4 | Pending |
| VIS-05 | Phase 4 | Pending |
| GAME-07 | Phase 5 | Pending |
| CONT-01 | Phase 5 | Pending |
| CONT-02 | Phase 5 | Pending |
| AUDIO-07 | Phase 5 | Pending |
| VIS-06 | Phase 5 | Pending |
| VIS-08 | Phase 5 | Pending |
| GAME-08 | Phase 6 | Pending |
| AUDIO-05 | Phase 6 | Pending |
| VIS-01 | Phase 6 | Pending |
| VIS-07 | Phase 6 | Pending |
| VIS-03 | Phase 7 | Pending |
| INFRA-03 | Phase 7 | Pending |
| DEL-01 | Phase 7 | Pending |
| DEL-02 | Phase 7 | Pending |
| DEL-03 | Phase 7 | Pending |

**Coverage:**
- v1 requirements: 31 total
- Mapped to phases: 31
- Unmapped: 0 ✓
- Phase 0 (Setup & Schedule) is preparatory — no v1 requirements directly mapped

---
*Requirements defined: 2026-04-26*
*Last updated: 2026-04-26 after roadmap creation (per-requirement traceability)*
