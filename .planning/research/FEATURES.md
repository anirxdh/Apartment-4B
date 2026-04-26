# Features Research: Apartment 4B

**Domain:** Lo-fi first-person horror investigation game (15-20 min playthrough)
**Researched:** 2026-04-26
**Confidence:** HIGH (multi-source corroboration across competitor titles + design pattern docs)

---

## Executive Summary

The successful indie horror titles in our reference set (Iron Lung, Crow Country, Faith, Anatomy, Mortuary Assistant, Puppet Combo's catalog) all share a common discipline: **they ship a tight, polished core loop and aggressively cut anything that doesn't reinforce dread.** Iron Lung famously has no first-person 3D movement at all — just a submarine console. Faith's controls are a movement key plus one action button. Anatomy is one room → tape player → exit, repeated with mounting degradation. Crow Country, the most "complete" of the bunch, still uses the disable-enemies toggle as its only "settings menu" of consequence.

The dominant insight: **what makes these games feel "polished" is not feature count — it's audio/light synchronization, minimal but consistent UX feedback (footsteps, interact prompt, tape-pickup juice), and ruthless removal of anything that breaks the trance.** A pause menu with twelve sliders does not make a horror game look indie-grade; it makes it look like a Unity asset flip. A single confident start screen, mouse-look that doesn't drift, and audio that ducks correctly during tape playback do.

For Apartment 4B specifically, this means: spend the polish budget on **(1) the lighter's flicker behavior, (2) the tape pickup/playback UI, (3) the Margaret AI's audio cues during the hunt, and (4) the loop ending's clock-reveal cut.** Cut combat, save systems, settings menus, multiple endings, and any inventory complexity beyond "you have a tape, you have a lighter."

---

## Feature Landscape

### Table Stakes (Must Have or Game Feels Broken)

These are the things competitors all ship and players unconsciously expect. Missing any of them makes the game feel like a student project.

| # | Feature | Why Expected | Complexity | Notes |
|---|---|---|---|---|
| T1 | **Mouse-look + WASD movement** (smooth, no drift, no acceleration weirdness) | Foundational FPS control. Bad mouse-look ends the demo in 5 seconds. | S | R3F PointerLockControls + Drei. Get sensitivity right (not too floaty). Lock pointer on click. |
| T2 | **Interact prompt on hover** (e.g. "[E] Pick up tape") | Players need to know what's interactive. Universal in horror. | S | Raycast from camera, on-hover show subtle prompt text. |
| T3 | **Footstep audio** (varies by surface OR consistent muffled) | Audio carries presence. Silent footsteps = walking through a void. | S-M | At minimum: one footstep loop tied to walking velocity. Better: 2-3 surface variants. |
| T4 | **Spatial/3D positional audio** for ambience and Margaret's humming | Without it, hunt sequence has no directional fear. | S | Three.js PositionalAudio. Critical for Act 6. |
| T5 | **Audio ducking during tape playback** | When a tape plays, ambience needs to drop. Otherwise dialog gets buried. | S | One AudioContext gain ramp on the ambience bus. |
| T6 | **A single, confident start screen** ("APARTMENT 4B — Press any key" + headphones recommendation) | Players need a "frame" before being dropped in. | S | Static title card, one button. No menu tree. |
| T7 | **Pause/quit** (ESC = pause overlay with "Resume / Restart" only) | Player needs an exit. Forced fullscreen with no escape feels broken. | S | Pause game loop, dim screen, two buttons. No settings sliders. |
| T8 | **Headbob / drunk camera sway** | Without it, camera feels like a flying drone. The drunk sway IS the cold-open's first character beat. | S | Sin-wave bob on camera Y while moving; doubled amplitude during Act 2 wake. |
| T9 | **Visual pickup feedback when collecting a tape** | Player needs confirmation their input did something. | S | Tape model fades + audible click + tape icon briefly appears in HUD corner. |
| T10 | **Death/restart loop OR no-death philosophy** | Needed if AI hunt has fail states. | M | **For us: caught by Margaret = scripted jump scare → respawn at last tape pickup. Or: caught = trigger ending early.** Decide before building hunt. |
| T11 | **Subtitles for Margaret's tapes** | Accessibility table stakes in 2026. Also: people watch demos muted on mobile. | S | Always-on subtitles during tape playback. CSS overlay. **Crucial for the viral video readability.** |
| T12 | **Loading state between scenes** (cold-open → game world) | Hard cuts with frozen frames look broken. | S | CSS fade-to-black between Act transitions. |

---

### Differentiators (The Things That Make OUR Game Special)

Each item below is **directly traced to a beat in the 60-second viral video**. If we cut it, we lose a beat. If we polish it, the beat hits harder.

| # | Feature | Viral Video Beat | Value Proposition | Complexity | Notes |
|---|---|---|---|---|---|
| D1 | **Lighter point-light with tension-based flicker** (flickers harder when Margaret is near) | 0:20 (body reveal), 0:45 (humming starts) | The lighter IS the camera. Its behavior is the emotional metronome of the game. | M | Three.js PointLight with intensity noise. Distance-to-Margaret modulates flicker amplitude. |
| D2 | **Cassette tape playback UI** (rendered tape player, spinning reels, playback waveform, tape-hiss preroll) | 0:30 montage | Anatomy proved the tape player itself can carry horror. Diegetic UI > floating UI. | M | World-space (tape inserts into player on counter) or HUD overlay. |
| D3 | **Body-disappears reveal on re-entry to kitchen** (subtle — no fanfare, just gone) | 0:45 ("Body gone. Humming starts.") | Tone-shift hinge of the entire game. Has to land silently. | S | Conditional render flag tied to tape-collected count. |
| D4 | **Margaret's humming as proximity audio** (faint when far, piercing when close, occasional sweet name-calls) | 0:45-0:50 | The horror mechanic is voice recognition — "wait, that's the woman from the tapes." | M | 3D PositionalAudio attached to Margaret's NavMesh agent. |
| D5 | **The loop-ending clock cut** (jumpscare → black → fade in to couch → camera POV unchanged → wall clock reads **2:47 AM** → same scream) | 0:55 — "the rewind moment" | This is the entire video's payoff. The cut needs to be PIXEL-for-pixel correct to the cold open framing. | M | Reuse Act 2 wake camera position/rotation/FOV exactly. Same lighting, same audio cue. The match is the trick. |
| D6 | **Comic-panel cold open with ElevenLabs narrator** (4 static AI-generated panels, Ken Burns zoom, narrator VO, fade between) | 0:00-0:10 | Sets the Pigpen tone. Cheaper than animated cutscene. | M | HTML/CSS layer over canvas, or in-canvas planes with image textures. ElevenLabs TTS pre-rendered. |
| D7 | **Same-voice betrayal payoff** (Tape 6 = "Real Margaret" voice register noticeably different from Tapes 1-5) | 0:30 (montage end) | The horror IS hearing the same voice tell you she's been lying. | S (audio gen) | Pre-render all 6 tapes with ElevenLabs voice settings tuned per register. |
| D8 | **Easter-egg apartment dressing** (BTK polaroid wall, Dahmer freezer, Ed Gein jars, Belle Gunness "Suitors" tape, Jack the Ripper letter) | 0:30 ("BTK flash" in montage) | Rewind/comments-engagement bait. People will pause to identify each one. | S-M (asset hunting) | Mostly Sketchfab/Poly Haven props with custom textures. |
| D9 | **Margaret AI: patrol + chase on lighter detection** (sees the lighter cone, not the player body) | 0:50 (implied by "Door. Key. Turn.") | Makes the lighter a DOUBLE-edged tool. | L | Simple FSM: Patrol → Suspicious → Chase → Lost. **Highest-risk feature on the list.** |
| D10 | **PS1 post-process stack** (vertex jitter shader, low-res render target, dithering, film grain, optional CRT scanlines) | Every frame | The aesthetic that makes this look "indie-grade in 2026". | M | R3F + drei `<EffectComposer>` with custom postprocessing. Codrops R3F PSX jitter tutorial is a forkable starting point. |
| D11 | **Margaret's Theme** (ElevenLabs Music API — slow, distorted lullaby, kicks in at body-disappears moment) | 0:45-1:00 | Music ARRIVAL is the cue. "When the music starts, you're being hunted." | S (after gen) | One pre-rendered loop. Fade-in trigger on body-disappears event. |

**Critical tracing note:** Cut any of D1-D5 and the viral video stops working. D6-D11 each enhance specific beats but could be downscoped without killing the video.

---

### Anti-Features (Tempting But Cut for Hackathon Scope)

| # | Anti-Feature | Why Tempting | Why Cut | What To Do Instead |
|---|---|---|---|---|
| A1 | Combat / weapons | "Players will want to fight back" | Combat dilutes powerlessness, which IS the horror | Sneaking + lighter on/off only |
| A2 | Inventory system | "We have tapes, lighter, key — needs a UI" | True inventory = inventory UI = item-combine menus = scope explosion | Lighter always equipped. Tapes auto-play. Keys auto-use. |
| A3 | Save / load | "What if a player dies on the hunt?" | 15-20 min playthrough — no save needed | Linear progression. Death = respawn at last tape (or trigger ending). |
| A4 | Settings menu | "Pro games have these" | Crow Country gets away with ONE accessibility toggle | Start screen has one line: "Headphones recommended. Mouse + WASD." |
| A5 | Multiple endings | "Replayability!" | Already cut in PROJECT.md. ONE loop hits 10× harder than three branched. | Hold the line. |
| A6 | Player name input / TTS personalization | "Margaret says YOUR name = scary" | Real-time TTS too risky. Loop ending replaces this. | Pre-baked tapes only. |
| A7 | Stamina / sprint | "Players need to run from Margaret" | Adds meter, UI, balancing | One walk speed. Hide better. |
| A8 | Mini-map / compass | "Players will get lost in 5 rooms" | Map kills the lighter's purpose (limited vision IS the gameplay) | Spatial design + door labels. |
| A9 | Tape rewind / fast-forward UI | "Players will want to re-listen" | Adds tape-management screen | Allow re-pickup of any played tape. No transport controls. |
| A10 | Detailed character animations on Margaret | "Hunt sequence needs a believable monster" | Animation rigging is XL work. PS1-jitter forgives stiffness. | One walk, one idle, one lunge. |
| A11 | Multiple lighting sources / flashlight upgrade | "Lighter dies, find a flashlight" | Defeats the entire core mechanic. The lighter is the game. | Lighter has effectively unlimited fuel. Flicker = tension. |
| A12 | Item examination / 360° rotate-to-inspect | "Players want to look at BTK polaroids closely" | Adds an inspection mode UI | Right-click to zoom. |
| A13 | Achievements / collectibles counter | "Engagement loop!" | 15-min linear narrative | The loop ending IS the replay hook. |
| A14 | A second Margaret form / monster transformation | "What if she becomes scarier in Act 6?" | Doubles asset/animation work. The horror is that she's the SAME woman. | One Margaret model. The shift is audio + lighting. |
| A15 | Mobile / touch controls | "More viewers on phones" | Already cut in PROJECT.md | Desktop game. Demo video plays on phones. |
| A16 | Tutorial overlay / pop-up hints | "Players might not know controls" | The drunk-sway IS the movement tutorial. The visible tape IS the pickup tutorial. | One static keyboard-hint card on start screen. |
| A17 | Battery UI for lighter (HUD %) | "Resource pressure" | Adds HUD element, forces battery balancing | Flicker behavior alone communicates tension. |
| A18 | Tape 7 (extended Margaret backstory) | "More lore" | Already cut in PROJECT.md | Folded into Tape 6. |
| A19 | Extended building exploration | "Make the world feel real" | Already cut. The cramped 2-apartment scope IS the dread. | Three environments only: 3B, stairs, 4B. |
| A20 | Difficulty modes | "Accessibility!" | Difficulty modes require balancing TWO games | One difficulty. Margaret hand-tuned. |

---

## Feature Dependencies

```
T1 (mouse-look) ──required-by──> ALL gameplay features
T2 (interact prompt) ──required-by──> D2 (tape playback), D7 (tape 6 reveal), T9 (pickup feedback)
T3 (footsteps) ──enhances──> D9 (Margaret AI — she should hear you, eventually)
T4 (spatial audio) ──required-by──> D4 (Margaret humming), D9 (hunt)
T5 (audio ducking) ──required-by──> D2 (tape playback), D6 (cold-open narration)
T8 (headbob) ──enhances──> D5 (loop-ending sway match)

D1 (lighter flicker) ──required-by──> D9 (Margaret detects lighter)
D1 (lighter flicker) ──visual-cue-for──> D4 (humming proximity)
D2 (tape playback UI) ──required-by──> D7 (tape 6 voice register reveal)
D3 (body disappears) ──triggers──> D4 (humming starts), D11 (Margaret's Theme), D9 (hunt mode)
D6 (comic intro) ──visually-mirrors──> D5 (loop ending — same couch, same clock)
D9 (Margaret AI) ──required-by──> D5 (jumpscare cut to ending)
D10 (PS1 post-process) ──enhances──> all visual beats; cut last if needed
D11 (Margaret's Theme) ──triggered-by──> D3 (body disappears)
```

### Critical Dependency Notes

- **D9 (Margaret AI) is the highest-risk dependency.** If it doesn't work, Act 6 collapses, and D5 loses its setup. **Build a fail-safe scripted version (Margaret on a fixed loop path) as the fallback.**
- **D5 (loop ending) depends on D6 (cold open).** Build the wake scene as a parameterized function so the ending can call it identically.
- **D3 → D4 → D11 fire as a single event chain.** Wire as one "Act 5 trigger" reducer action.
- **T11 (subtitles) is critical for the viral video.** Most TikTok/Twitter viewers watch muted.

---

## MVP Definition (Hackathon Build Order)

### Vertical Slice (Day 1-2)
The minimum playable demo that proves the concept:
- T1, T2, T6, T7 — Movement, interact, start screen, pause
- T8 — Headbob (drunk sway variant)
- D1 — Lighter point-light with basic flicker
- D2 — Tape pickup → playback → audio plays with subtitles
- D6 — Comic intro (even if just 2 panels)
- D7 — Pre-baked tapes 1-6 from ElevenLabs

### Core Build (Day 3-5)
The full playthrough:
- T3, T4, T5 — Footsteps, spatial audio, ducking
- T9, T10, T11, T12 — Pickup feedback, death/restart, subtitles, transitions
- D3 — Body disappears trigger
- D4 — Margaret humming proximity
- D8 — Easter-egg apartment dressing
- D11 — Margaret's Theme triggered

### Final Polish (Day 6-7)
The "indie-grade" layer:
- D5 — Loop ending cut (camera-match to Act 2)
- D9 — Margaret AI patrol + chase
- D10 — PS1 post-process stack

### Cut Order If Time Runs Out
1. **D10 (PS1 shader)** — Game still works without it
2. **D9 (Margaret AI)** — Replace with scripted patrol on fixed timer
3. **D8 (Easter eggs)** — Reduce from 6 to 2-3 highest-impact
4. **D6 (comic intro)** — Reduce to 2 panels or text title-card
5. **NEVER cut D1-D5 and D7** — these ARE the viral video

---

## Feature Prioritization Matrix

| Feature | User/Viewer Value | Implementation Cost | Priority |
|---|---|---|---|
| T1 Mouse-look + WASD | HIGH (foundational) | LOW | **P0** |
| T2 Interact prompt | HIGH | LOW | **P0** |
| T4 Spatial audio | HIGH (hunt) | LOW | **P0** |
| T5 Audio ducking | HIGH (tape clarity) | LOW | **P0** |
| T6 Start screen | HIGH | LOW | **P0** |
| T8 Headbob/sway | HIGH (cold-open + ending mirror) | LOW | **P0** |
| T11 Subtitles | HIGH (viral video readability) | LOW | **P0** |
| D1 Lighter flicker | HIGH (atmosphere core) | MEDIUM | **P0** |
| D2 Tape playback UI | HIGH (interaction core) | MEDIUM | **P0** |
| D3 Body disappears | HIGH (tone shift hinge) | LOW | **P0** |
| D4 Margaret humming | HIGH (hunt atmosphere) | MEDIUM | **P0** |
| D5 Loop-ending clock cut | CRITICAL (viral payoff) | MEDIUM | **P0** |
| D6 Comic intro | HIGH (sets tone) | MEDIUM | **P0** |
| D7 Same-voice betrayal | CRITICAL (concept core) | LOW (audio gen) | **P0** |
| D11 Margaret's Theme | HIGH (tone shift cue) | LOW | **P0** |
| T3 Footstep audio | MEDIUM | LOW | P1 |
| T7 Pause | MEDIUM | LOW | P1 |
| T9 Pickup feedback | MEDIUM | LOW | P1 |
| T10 Death/restart | MEDIUM | MEDIUM | P1 |
| T12 Loading transitions | MEDIUM | LOW | P1 |
| D8 Easter eggs | MEDIUM (engagement bait) | MEDIUM | P1 |
| D9 Margaret AI hunt | HIGH (Act 6 core) | HIGH | P1 (with scripted fallback) |
| D10 PS1 post-process | HIGH (looks indie-grade) | MEDIUM | P1 |

**Priority key:** P0 = required for viral video. P1 = should-have. (No P2 — already aggressively cut.)

---

## Competitor Feature Analysis

| Feature | Iron Lung | Anatomy | Faith | Mortuary Asst | Crow Country | Apartment 4B |
|---|---|---|---|---|---|---|
| Player movement | None (sub) | Walk only | 4-direction | Walk only | Walk + aim | Walk + look |
| Inventory | None | None | None | Embalming tools | Tank-controls | None |
| Combat | None | None | Crucifix raise | None (rituals) | Yes | None |
| Settings menu | Minimal | None | None | Standard | Accessibility toggle | One toggle |
| Save system | None | None | Per-chapter | Yes (shifts) | Yes | None |
| Tape/audio centerpiece | Camera photos | Cassettes | Pixel cutscenes | Audio tapes | Notes | Cassettes ← matches lineage |
| Stalker AI | None | Implied | Roaming demons | Possessed body | Enemies (cuttable) | Margaret hunt |
| Aesthetic shader | Sub UI | PSX raw | 8-bit Atari | VHS / 32-bit | PS1 + modern | PS1 + CRT |
| Multiple endings | Effectively one | Effectively one | Multiple (small) | Multiple | Multiple | One (loop) |
| Length | 30 min | 20-30 min | 30 min/chapter | 4-6 hrs | 5-6 hrs | 15-20 min |

**Pattern:** Shorter games cut harder. We're in Anatomy/Iron Lung scope tier — match their feature minimalism.

---

## Polish Items That Move Demo From "Student" to "Indie-Grade"

1. **Audio ducks correctly during tape playback** (T5)
2. **Mouse-look has no acceleration drift** (T1)
3. **Lighter flicker has rhythm, not random noise** — perlin noise + tension state (D1)
4. **Subtitles match Margaret's audio frame-accurate** (T11)
5. **Cold open's couch position EXACTLY matches the ending's couch position** (D5/D6)
6. **Footsteps muffle on carpet vs click on tile** (T3)
7. **Pause doesn't kill audio loop** (T7)
8. **Margaret's humming is positional 3D, not stereo** (T4/D4)
9. **Tape pickup has tactile "click" SFX + camera nudge** (T9)
10. **PS1 jitter shader is tuned, not maxed-out** (D10)

---

## Key Findings Summary for Roadmap

- **Phase ordering:** Foundation (T1-T8) → Tape Loop (D2/D6/D7) → Atmosphere (D1/D11/D8) → Tone Shift (D3/D4) → Hunt (D9) → Ending (D5) → Polish (D10/T9-T12)
- **D5 (loop ending) is the highest-stakes single feature** — build cold-open's camera state as reusable function from day 1
- **D9 (Margaret AI) is the highest-risk feature** — have scripted-loop fallback ready
- **T11 (subtitles)** matters more than any single visual feature for the viral video
- **Anti-features list reinforces and extends PROJECT.md's Out of Scope** — added: combat, inventory complexity, sprint, mini-map, tape rewind, item inspection, achievements, monster transformation, tutorial overlays, battery HUD, difficulty modes
- **Confidence is HIGH** — competitor patterns well-corroborated

---

## Open Questions for Phase-Specific Research

1. **Tape playback UI form factor** — diegetic in-world tape player vs HUD overlay? Worth a 1-hour spike during the build.
2. **Margaret AI implementation in R3F** — is there a maintained NavMesh package, or hand-tuned waypoints?
3. **PS1 jitter shader tuning values** — Codrops gives starting values, but per-scene tuning needed.
4. **Loop count** — 1 vs 2? Recommend ship 1 for demo cut, allow extending to 2 if time permits.

---

## Sources

- Player Experience of Minimalist Video Game Design: Case Study of Iron Lung (SAGE Journals)
- Iron Lung on Steam
- The Mortuary Assistant (Wikipedia, TV Tropes)
- Crow Country (Wikipedia, Game Informer review)
- ANATOMY by Kitty Horrorshow (Itch.io, TV Tropes, Medium essays)
- Puppet Combo (Wikipedia, GameRant)
- FAITH: The Unholy Trinity (Wikipedia, GameSkinny review)
- AI and Games — Amnesia: The Bunker beast mechanics
- 6 Horror Games That Utilize Unique Lighting Mechanics (GameRant)
- Dynamic Lighting for Tension in Games (Game Studies)
- Codrops — How to Create a PS1-Inspired Jitter Shader with R3F
- Game Developer — 10 design lessons learned from 30 years of horror games
- Pro First Person Horror Template (Fab)
- Game UI Database (pause references)
