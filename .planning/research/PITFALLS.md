# Pitfalls Research

**Domain:** Browser-based first-person 3D horror game (R3F + ElevenLabs) shipped in a 1-week hackathon
**Researched:** 2026-04-26
**Confidence:** HIGH (technical pitfalls verified against R3F docs, ElevenLabs docs, MDN; design pitfalls verified against indie horror postmortems)

This document is opinionated and project-specific. Generic dev advice has been excluded. Each pitfall maps to a phase of the Apartment 4B roadmap and includes the exact failure mode, the warning sign that flags it early, and the concrete fix.

---

## Critical Pitfalls

### Pitfall 1: Browser autoplay policy silently blocks the cold open

**Severity:** CRITICAL
**Category:** Tech (browser audio)

**What goes wrong:**
The narrator monologue, rain ambience, and Margaret's Theme are all triggered before the user has clicked. Chrome, Safari, and Firefox refuse to play, the `AudioContext` stays in `suspended` state, and the player sees comic panels in dead silence. The cold open — the *entire* emotional setup — fails. On Vercel deploy this looks like "the audio is just broken" and judges close the tab.

**Why it happens:**
Modern browsers require a user gesture (click, keypress, tap) before any `AudioContext` can produce sound or any `<audio>` element can `.play()` unmuted. R3F starter templates often instantiate audio in `useEffect` on mount, which runs before any user interaction. The `play()` promise rejects with `NotAllowedError`, and most devs never catch it.

**How to avoid:**
1. Gate the entire game behind a fullscreen "CLICK TO ENTER APARTMENT 4B" button. This is also good horror UX (commits the player) and good autoplay UX (creates the user gesture).
2. Inside that click handler, do three things in this order: (a) `audioContext.resume()`, (b) play a tiny silent buffer to "unlock" iOS, (c) start the cold-open audio chain.
3. Use a single global `AudioContext` shared across all sounds — don't create new ones per asset.
4. Wrap every ElevenLabs playback call in a `bootAudio()` function that asserts `audioContext.state === 'running'` and warns loudly if not.
5. Test in an Incognito window before every demo — autoplay state can be cached per-origin in normal browsing.

**Warning signs:**
- Console shows `NotAllowedError: play() failed because the user didn't interact with the document first`
- `audioContext.state === 'suspended'` after page load
- Audio works on your dev machine but not in Incognito or on a fresh device
- Demo video records silent intro

**Phase to address:** Phase 2 (Audio System Foundation) — must be the FIRST thing built in Phase 2, before any ElevenLabs wiring.

---

### Pitfall 2: Voice clone uncanny valley — Margaret sounds robotic, not haunting

**Severity:** CRITICAL
**Category:** Design (audio) — the project explicitly stakes its identity on this

**What goes wrong:**
The single voice clone for Margaret is the entire emotional arc of the game. If she sounds like a stilted TTS reading a Wikipedia article, the bonding never lands, the betrayal feels silly, and the loop ending is just "weird AI voice yells at you." The viral video flops because the audio is the meme — robotic Margaret is unwatchable. This is the highest-impact failure mode in the project.

**Why it happens:**
1. **Stability set too high** (default is often ~0.5 or higher). High stability produces *consistent* voice, NOT *emotional* voice. The model defaults to flat, safe readings.
2. **Scripts written as written prose** — full sentences, formal grammar — give the model no emotional signal.
3. **Insufficient source audio** — Instant Voice Cloning needs >60 seconds of clean source at >192 kbps; below 128 kbps the clone loses cadence.
4. **Same stability/similarity settings for all three registers** (Scared / Real / Sweet) — they need different configs.
5. **Eleven Flash v2.5 used for narrative content** — Flash is for low-latency conversational use, not emotional storytelling. Use Eleven Multilingual v2 (or v3 if available) for narrative.

**How to avoid:**
1. **Stability 30–40%, Similarity 70–80%, Style Exaggeration 25–50%, Speaker Boost ON** for all three Margaret registers. Use Eleven Multilingual v2 for tapes/intro, NOT Flash.
2. **Rewrite every tape script for the ear, not the page.** Short sentences. Sentence fragments. Em dashes. Ellipses. Sighs written as "[sigh]" or "...". Read every line aloud before generating.
3. **Use punctuation as direction.** Periods = pause. Commas = breath. Ellipses = trailing fear. Capitalized word = emphasis (use sparingly — max 1–2 caps per paragraph).
4. **Three separate voice configs** (not one config used three ways): Scared = stability 25%, more style. Real = stability 50%, less style (cold/lucid). Sweet = stability 35%, max similarity (grandmotherly warmth).
5. **A/B test EVERY tape generation.** Generate 3 takes per tape, pick the most chilling. Discard generations that sound flat — re-prompt or re-tune.
6. **Source audio for the clone** must be >60s, clean, 192+ kbps, single speaker, neutral emotional baseline. Test the clone with one throwaway line before generating tape 1.

**Warning signs:**
- A teammate hears a tape generation and says "it sounds AI" — STOP and re-tune before generating more.
- The same emphasis pattern shows up on every line (model is over-relying on its default prosody).
- Margaret sounds the same when scared as when calm — your three registers aren't actually distinct.
- "Why does she sound like she's reading?" — your scripts are too prose-y.

**Phase to address:** Phase 2 (Audio System) for tooling; **Phase 3 (Voice Direction & Tape Generation)** as a dedicated phase. This deserves its own phase.

---

### Pitfall 3: Demo video left for the last day → no time to record, edit, or re-shoot

**Severity:** CRITICAL
**Category:** Hackathon scope/process

**What goes wrong:**
Day 7 arrives. The game is "done" but the loop ending has a bug, the lighter flicker on Margaret reveal is wrong, the audio sync on the jumpscare is off, you forgot to capture the polaroid wall close-up, OBS dropped frames, and the screen recorder caught your taskbar. You submit a 60-second video that doesn't actually show the time-loop reveal. The viral hook (the rewind moment on the 2:47 AM clock) is missing. The submission fails because ElevenHacks judges *watch the video first*.

**Why it happens:**
- "We'll record once it's polished" — but it's never polished enough.
- Underestimating editing time. A 60-second cut needs 4–6 hours of recording + editing for a hackathon-quality result.
- Not having the beat sheet pre-shot (the design spec already has the 60-second beat sheet — just shoot to it).
- Bugs only become visible when recording (dropped frames, audio desync, mouse cursor visible in pointer-locked scene).

**How to avoid:**
1. **Record a "scratch cut" at end of Day 4 / start of Day 5** even if the game is half-done. Use placeholders. The point is to discover what's missing while there's still time.
2. **Final demo video must be RECORDED by end of Day 6** (24h before submission). Day 7 is editing + buffer for re-shoots.
3. **Shoot directly to the beat sheet in section 9 of the design spec.** Don't improvise. Script every shot before the camera rolls.
4. **Hide the cursor, hide HUD overlays, mute browser notifications, close other tabs.** Use OBS with a clean Chrome profile in a Vercel preview URL — not localhost.
5. **Capture B-roll separately** (close-ups of polaroids, freezer, tape labels) so you can cut to them in editing without needing to re-stage in-game.
6. **The clock-rewind moment** — record this twice from two angles/playthroughs so you have a clean cut for the final reveal.

**Warning signs:**
- Day 5 and you haven't opened OBS yet
- You're still adding game features instead of polishing existing ones in the last 48h
- The team can't agree on which 60 seconds to show
- No one has watched a draft cut yet

**Phase to address:** Phase 0 (Setup) — schedule the demo-cut date. **Phase 7 (Polish & Demo)** is dedicated to recording, but the *scratch cut* belongs in Phase 5/6 as a forcing function.

---

### Pitfall 4: Multiple dynamic point lights with shadows tank framerate

**Severity:** CRITICAL
**Category:** Tech (R3F performance)

**What goes wrong:**
The lighter is a point light with shadows. Add Margaret's "humming aura" point light. Add a flickering kitchen bulb. Add the freezer's interior glow. Each shadow-casting point light adds a 6-face cube shadow map render per frame. By the third dynamic shadow-casting point light, FPS drops from 60 → 22 on integrated GPUs. The game is unplayable on the laptops the judges will use.

**Why it happens:**
- Three.js point-light shadows render to a cube map (6 passes per frame per light). This compounds quickly.
- R3F starter templates set `shadow-mapSize-width={2048}` by default, which is overkill for low-poly horror.
- Devs add lights one at a time and don't notice the cumulative cost until much later.
- Default WebGLRenderer has no built-in shadow culling for off-screen lights.

**How to avoid:**
1. **Exactly ONE shadow-casting point light: the lighter.** Everything else is a non-shadow-casting light or fake (baked emissive textures, billboard sprites with additive blending).
2. **`shadow-mapSize` = 512 or 1024**, not 2048. Lo-fi PS1 aesthetic forgives soft shadows.
3. **Cap shadow distance.** Set `lighter.shadow.camera.far = 8` (meters). The lighter only illuminates the immediate area — long shadow casters are wasted compute.
4. **Use `BasicShadowMap`** (not PCFSoft) for the PS1 vibe AND a perf win.
5. **Fake the freezer/kitchen bulbs** with emissive materials + a small non-shadow `pointLight` with `castShadow={false}`.
6. **Profile early.** Open Chrome DevTools Performance tab on Phase 4 and check frame budget. If you're already at 18ms/frame with one room, you have no headroom.

**Warning signs:**
- FPS drops below 45 with only the lighter and one room loaded → STOP, fix lighting, before adding more rooms
- `renderer.info.render.calls` > 200 → too many draw calls, likely from shadow passes
- Mac fans spin up during testing
- Margaret's hunt phase is choppy (her presence triggers extra effects)

**Phase to address:** Phase 4 (First Room + Lighting) — establish the lighting budget before any other room is built. Lock in "1 shadow-casting light, max" as a project rule.

---

### Pitfall 5: R3F memory leaks from un-disposed tape audio + GLTF models

**Severity:** HIGH
**Category:** Tech (R3F lifecycle)

**What goes wrong:**
Each tape playback loads a new audio buffer. Each room transition loads new GLTF geometries/textures. Three.js does NOT garbage-collect GPU resources — you must call `.dispose()` explicitly. After 15 minutes of play (the full game length), browser memory hits 1.5 GB, audio starts crackling, and on lower-end devices the WebGL context crashes with `CONTEXT_LOST_WEBGL`. The game dies right at the loop ending — the worst possible moment.

**Why it happens:**
- R3F's automatic disposal handles components that unmount, but cached `useLoader` results and manually-created `BufferGeometry` instances aren't auto-disposed.
- Audio buffers held in React state never get released.
- GLTF textures loaded as `ImageBitmap` need both `texture.dispose()` AND `texture.source.data.close?.()`.
- Re-creating materials on prop change instead of memoizing them spawns new GPU resources every render.

**How to avoid:**
1. **Single global audio manager** that loads tape audio buffers ONCE at game start (or on first listen) and reuses them. Never recreate.
2. **`useGLTF.preload(url)` for every model at boot.** Load once, reuse instances. Set `dispose={null}` on meshes that share global geometry.
3. **Memoize materials** with `useMemo` — never construct `new THREE.MeshStandardMaterial()` inside render.
4. **Add a debug overlay** (in dev only) showing `renderer.info.memory.geometries`, `.textures`, and `performance.memory.usedJSHeapSize`. Watch these during a full playthrough — if they grow unbounded between rooms, you have a leak.
5. **On scene transitions**, explicitly `.dispose()` removed geometries and textures, then `renderer.dispose()` is NOT what you want — keep the renderer, dispose the assets.

**Warning signs:**
- Geometries/textures count in `renderer.info.memory` keeps growing between room transitions
- Tab memory crosses 1 GB during playthrough
- Audio glitches or distortion late in the game
- `WebGL: CONTEXT_LOST_WEBGL` in console

**Phase to address:** Phase 2 (Audio Manager) for audio caching; Phase 4 (Asset Pipeline) for GLTF caching. Build the debug overlay in Phase 1.

---

### Pitfall 6: ElevenLabs API called at runtime instead of pre-generated

**Severity:** CRITICAL
**Category:** Tech / Hackathon scope

**What goes wrong:**
The team wires up ElevenLabs to call TTS live when the player picks up a tape. Demo day: rate limit hit (429), tape audio fails to play, OR there's a 4-second delay between picking up the tape and hearing it. The horror beat is destroyed. Music API generation can take 10–30 seconds — way too long for a real-time game beat. The player notices and the immersion dies. Worse: judges trying the live demo URL exhaust the API key in an hour.

**Why it happens:**
- ElevenLabs returns 429s on plan limits and concurrency limits — generous but not infinite.
- Music generation latency is not real-time-suitable; even streaming has noticeable startup time.
- Voice generation costs credits per character — playing on every player action burns budget fast.
- The same line generated twice will sound *slightly different* — bad for consistency.

**How to avoid:**
1. **Generate ALL audio assets ahead of time** — tapes, narrator monologue, Margaret's Theme, all hum/scream/whisper variants — and bundle them as static `.mp3`/`.ogg` files in `/public/audio/`. The runtime game never calls ElevenLabs.
2. **Build a one-shot generation script** (`scripts/generate-audio.ts`) that takes the tape script + voice config and produces all audio files. Runs once, commits the outputs.
3. **Cache aggressively.** Same line text → same audio file. Hash the input to detect changes.
4. **Treat generated audio as source-of-truth.** Once a take is "the one," lock it in `/public/audio/locked/` and don't regenerate accidentally.
5. **For Margaret's Theme**, generate it Day 2, A/B test with the team, lock by Day 3. Music API latency makes runtime generation a non-starter regardless.

**Warning signs:**
- Anywhere in the codebase: `await elevenlabs.textToSpeech(...)` inside game loop or interaction handler
- Network tab shows requests to `api.elevenlabs.io` during gameplay
- Audio assets not committed to repo
- "We'll generate it on the fly" — STOP. No.

**Phase to address:** Phase 2 (Audio System) — establish "all audio is pre-generated, bundled, and committed" as the project rule before Phase 3 generates any tapes.

---

### Pitfall 7: PointerLockControls breaks on ESC + re-lock spam

**Severity:** HIGH
**Category:** Tech (R3F controls)

**What goes wrong:**
Player presses ESC mid-game (instinct), the pointer unlocks. They click to re-lock immediately — DOMException: "user has exited the lock before this request was completed." The mouse stops responding. Camera jumps to a random orientation. Player is stuck looking at the floor unable to move the mouse. Demo video shows a confused player who can't aim. Easy to reproduce on Mac trackpads where users frequently click-tap.

**Why it happens:**
- The browser enforces a ~1.5 second cooldown after `exitPointerLock()` before another `requestPointerLock()` can succeed.
- R3F's `PointerLockControls` doesn't gracefully handle this — the error bubbles up and breaks state.
- Rapid-click users (game-jam judges in particular) spam the click → permanent broken state.

**How to avoid:**
1. **Wrap `requestPointerLock()` in a try/catch and a debounce.** If it throws, show a "Click to continue" overlay and wait for the next click (but with a 1.5s grace period before attempting re-lock).
2. **On ESC, show a pause-style overlay** ("Click to resume") instead of letting the player flail in the unlocked state. Visual confirmation of what state they're in.
3. **Listen for the `pointerlockerror` event** explicitly and recover gracefully.
4. **Don't use PointerLockControls in menus** — only in active gameplay. Comic intro and ending overlays should not request lock.
5. **Cursor styling:** when pointer is locked, hide all UI cursors. When unlocked, show the "click to enter" prompt in the center.

**Warning signs:**
- Console: `Uncaught (in promise) DOMException: The user has exited the lock before this request was completed`
- Tester says "I pressed escape and the game broke"
- Camera jumps when re-engaging mouse look

**Phase to address:** Phase 1 (Player Controls) — bake the recovery overlay into the controls scaffolding before any other input work.

---

### Pitfall 8: Margaret AI overscoped — burns days, doesn't ship, doesn't even feel scary

**Severity:** HIGH
**Category:** Hackathon scope / Design

**What goes wrong:**
Team spends 3 days building a sophisticated NavMesh-based hunting AI with line-of-sight, sound-detection, and dynamic patrol routing. It works mechanically but the player can't tell what triggered her — she just appears, then disappears, no tension arc. Meanwhile audio polish, tape voice direction, and the loop ending are unfinished. The "smart" AI is invisible to players in a 15-minute playthrough; the *atmosphere* is what scares them.

**Why it happens:**
- AI is the "fun engineering problem" — feels like the most interesting piece. Engineering attention concentrates here.
- Players in horror games can't tell whether AI is sophisticated or scripted; they only feel the *experience*.
- Smart AI without telegraphing is indistinguishable from random AI.

**How to avoid:**
1. **Margaret's Act 6 hunt = scripted patrol path with one detection rule** ("if player is in the same room with lighter on for >2 seconds, transition to chase"). Done. Ship.
2. **No NavMesh.** Hardcoded waypoints with linear interpolation between them. The apartment is small (5 rooms). 8–12 waypoints total.
3. **Telegraph EVERYTHING.** Humming gets louder when she's near. Margaret's Theme volume swells in chase. Footsteps audible through walls. The AI is the *audio cue*, not the geometry.
4. **Hide her behind audio cues 80% of the time.** She's only visible at the end (the jumpscare). Until then she's a sound — which is way scarier and zero AI complexity.
5. **Hard time-box: AI must work end-to-end (patrol → detect → chase → game over) in 1 day max.** If it takes longer, simplify further.

**Warning signs:**
- "Let me add line-of-sight cone detection" — STOP
- Day 4 and the AI is still in scaffolding
- The team is debugging pathfinding instead of recording demo footage
- "It needs to feel intelligent" — no, it needs to feel *threatening*

**Phase to address:** Phase 6 (Hunt + Loop Ending) — scope hard. AI is a 1-day task, audio direction for the hunt is a 1-day task.

---

### Pitfall 9: Loop ending falls flat — confuses the player instead of disturbing them

**Severity:** HIGH
**Category:** Design (narrative)

**What goes wrong:**
The jumpscare hits, player is back on the couch. Player thinks "oh, the game crashed and reloaded" or "is this a glitch?" The thematic punch ("there is no escape") is lost because the player didn't *recognize* it as the same opening. The viral video doesn't land because viewers also miss it. The whole game becomes pointless because its central trick was telegraphed too subtly.

**Why it happens:**
- The opening is too long ago in player memory (~20 minutes earlier) for them to recognize the exact details.
- The clock detail (2:47 AM) requires the player to *look* at the clock — many won't.
- If the loop transition is too slick, it reads as a scene transition, not a recurrence.
- Over-explaining ("YOU ARE TRAPPED IN A LOOP") destroys the punch; under-explaining loses the audience.

**How to avoid:**
1. **Make the recurrence undeniable.** Identical camera angle. Identical drunk-sway. Identical clock framing. Identical scream timing. The player must feel "wait, this is *exactly* the same."
2. **Force-frame the clock.** On loop wake, do a ~1-second slow camera tilt up to the clock so the player CAN'T miss the 2:47 AM. This is the meme moment for the viral video too.
3. **Identical scream audio file.** Not a new variant. Bit-for-bit the same — players' ears will catch this even if their eyes don't.
4. **One additional wrongness on the loop** to confirm it's not a bug: e.g., the lighter on the coffee table is now *lit* (it shouldn't be), or the window has rain *running upward*. One subtle horror detail that says "no, this is intentional, you are in hell."
5. **Title card "APARTMENT 4B" + same scream over credits** — bookmarks the loop and gives the audience the cue to feel the dread.
6. **DO NOT add any text explaining the loop.** Trust the player. The viral video comments will explain it for you.

**Warning signs:**
- Playtester says "I think it crashed?" — your loop reads as a bug, not a feature
- Playtester says "what just happened?" without a follow-up "oh shit" — the recognition didn't land
- The intro is so different from the loop that they're not visually identical
- You're tempted to add explanatory text

**Phase to address:** Phase 6 (Hunt + Loop Ending) — design the loop transition as carefully as the opening.

---

### Pitfall 10: Audio polish left for last day — placeholders ship to demo

**Severity:** HIGH
**Category:** Hackathon process / Design

**What goes wrong:**
Programmer-art audio (royalty-free rain that loops badly, scream that's a stock asset, no tape hiss between dialogue lines, no music ducking when Margaret speaks) is "good enough for now." Day 7 you don't have time to fix it. The demo ships with audio that doesn't carry the emotional weight the design spec demands. **The project's stated core value — "Audio IS the game" — fails.**

**Why it happens:**
- Audio polish (mastering, ducking, ambience layering, transition fades) feels less urgent than gameplay bugs.
- The team can't hear the issue after 100 hours of testing.
- ElevenLabs assets generated late = no time to A/B test or re-tune.

**How to avoid:**
1. **Generate ALL ElevenLabs assets by end of Day 4.** Lock them. Day 5–7 is implementation and polish only.
2. **Audio polish is its own dedicated phase**, not "stuff we do at the end."
3. **Build the audio system in Phase 2 with ducking, layering, and crossfade primitives from day one.** Don't bolt these on later — bake them into the audio manager.
4. **Use a fresh listener** (a teammate or friend who hasn't heard it 100x) on Day 5. They'll catch what you can't.
5. **Tape hiss between every line of Margaret's tapes** — single most cost-effective polish (1 ambient layer, transformative effect).
6. **Dynamic ducking** — when Margaret speaks during the hunt, drop ambience by 6 dB. When music swells, drop ambience further. Otherwise it's a wall of mush.
7. **Final mix pass on Day 6** — listen to the entire game on headphones in a quiet room. Adjust levels.

**Warning signs:**
- Day 5, half the audio assets are still stock/placeholder
- No one has done a full audio pass on headphones
- Audio levels are inconsistent between rooms or scenes
- You can't hear Margaret's whispers over the rain

**Phase to address:** Phase 2 (Audio System) for primitives; Phase 7 (Polish) for final mix; **Phase 3 (Voice Direction)** caps the deadline for asset generation.

---

## Moderate Pitfalls

### Pitfall 11: GLTF asset pop-in / white flash on first render

**Severity:** MEDIUM
**Category:** Tech (R3F)

**What goes wrong:** Models load asynchronously via Suspense. Brief flash of untextured geometry or background color when each room enters. Breaks immersion at scene transitions.

**Prevention:**
- `useGLTF.preload(url)` for ALL models in a single boot manifest at game start
- Show a thematic loading screen ("Apartment 4B is waking up...") that holds until preload completes
- Use Drei's `<Preload all />` inside Canvas
- Render the scene 1 frame off-screen before transitioning camera in (warm-up frame to compile shaders)

**Phase:** Phase 4 (Asset Pipeline)

---

### Pitfall 12: Lighter flicker pattern looks fake / mechanical

**Severity:** MEDIUM
**Category:** Design (atmosphere)

**What goes wrong:** Sine-wave or `Math.random()` flicker reads as a video filter, not a real flame. Players consciously notice it.

**Prevention:**
- Use Perlin noise (or layered sines at different frequencies) on intensity AND a tiny position jitter
- Tension-coupled: flicker amplitude scales with proximity to scary triggers
- One-shot "puff" flickers on scripted moments (Margaret reveal) — manual, not procedural
- Sample real candle/lighter footage for reference

**Phase:** Phase 4 (Lighting)

---

### Pitfall 13: Comic-panel intro doesn't match in-game tone

**Severity:** MEDIUM
**Category:** Design (visual)

**What goes wrong:** AI-generated comic panels look polished/clean and clash with PS1 lo-fi 3D. Reads as two different games stitched together.

**Prevention:**
- Apply same film-grain + chromatic aberration filter to comic panels that you use in-game
- Push the Pigpen webtoon "rough ink" aesthetic deliberately (not "polished comic art")
- Cold open transition: comic panel fades to black with audio bridge (rain ambience starts in panel 4, carries into 3D wake) — audio glues the two aesthetics together

**Phase:** Phase 5 (Comic Intro / Cutscene System)

---

### Pitfall 14: Tape puzzle clues unclear → player gets stuck → quits before Margaret hunt

**Severity:** MEDIUM
**Category:** Design (puzzle)

**What goes wrong:** The 0314 birthday clue requires player to remember a date Margaret mentioned offhandedly. The symbol order requires connecting Tape 4 to a wall they may not have seen. Player gets stuck on Puzzle 2 and never reaches Acts 5/6 — never sees the body disappear, never sees the hunt, never reaches the loop ending.

**Prevention:**
- Every tape clue should be repeated or hinted at TWICE in the audio (once in Margaret's voice, once via environmental detail)
- Add a "diary" or "notes" auto-tracker (passive — collects clues automatically as tapes play, no UI input needed)
- Soft hint system: if player has been in the same room for >3 minutes, Margaret's voice softly hums in the direction of the next puzzle target
- Playtest with ONE non-team member by Day 5 — they will get stuck where you don't

**Phase:** Phase 5 (Puzzle Chain) + Phase 7 (Playtest pass)

---

### Pitfall 15: Vertex jitter / PS1 shader breaks UI text legibility

**Severity:** MEDIUM
**Category:** Tech (rendering)

**What goes wrong:** Applied as a global post-process, vertex jitter wobbles the tape labels, the wall safe digits, and the front-door lock display. Player can't read clues.

**Prevention:**
- Apply jitter only to world geometry, not UI overlays
- Render UI in a separate React DOM layer above the Canvas (HTML overlay), not as in-scene text
- Test legibility at 720p (lowest realistic resolution for the demo video)

**Phase:** Phase 4 (Post-processing)

---

### Pitfall 16: ElevenLabs Music API "Margaret's Theme" generation produces unusable take

**Severity:** MEDIUM
**Category:** Tech (ElevenLabs)

**What goes wrong:** Music API generation latency is 10–60s and quality varies. Generated theme might be too upbeat, too melodic, or the wrong mood. You don't know until it returns.

**Prevention:**
- Generate Margaret's Theme on Day 2 (early) so there's time to regenerate with different prompts
- Generate 5–10 takes with varied prompts ("slow distorted lullaby in minor key", "music box descending", "warped piano lullaby with detuned strings"), pick the best
- Have a backup royalty-free fallback ready (CC0 horror loop) in case Music API doesn't deliver
- Lock the chosen theme by Day 3 — do not regenerate after that

**Phase:** Phase 2/3 (Audio asset generation)

---

### Pitfall 17: Vercel deploy works but ElevenLabs CORS / API key exposed

**Severity:** MEDIUM
**Category:** Tech / Security

**What goes wrong:** API key embedded in client bundle for "convenience"; viewers of the demo URL can extract it from network tab and burn your credits. Or: client-side ElevenLabs SDK call from browser fails CORS.

**Prevention:**
- ElevenLabs is called ONLY at build/script time (per Pitfall 6), never from the deployed client. So no API key in client at all.
- If you absolutely need runtime calls, route through a Vercel serverless function with the key in env vars
- Do `git secrets` scan before pushing
- Rotate the key after the hackathon regardless

**Phase:** Phase 2 (Audio system) + Phase 0 (Setup of build pipeline)

---

### Pitfall 18: Pointer-lock + audio context broken in Safari

**Severity:** MEDIUM
**Category:** Tech (browser compat)

**What goes wrong:** Demo URL works in Chrome. Judge opens in Safari → pointer lock requests fullscreen approval, audio context unlock requires extra silent-buffer trick, lighter point-light renders differently due to WebGL2 quirks.

**Prevention:**
- Chrome-only is acceptable for hackathon submission, but ADD a clear warning on the entry page: "For best experience, open in Chrome"
- Test in Safari at least once on Day 6 — discover deal-breakers in time to either fix or warn
- The silent-buffer iOS audio unlock trick is also a Safari fix (one-time `<audio>` element `.play()` of empty buffer)

**Phase:** Phase 7 (Polish) — Safari pass on Day 6

---

## Minor Pitfalls

### Pitfall 19: Drunk camera sway intensity too high → playtesters get motion sick

**Severity:** LOW
**Category:** Design

**Prevention:** Sway amplitude < 1.5° / 5px. Sway only at game start (drunk effect = tutorial bridge), fades over 60 seconds. Add a subtle one-line "Press M to reduce camera motion" hint in the entry screen.

**Phase:** Phase 1 (Player Controls)

---

### Pitfall 20: Headphone-only experience but no warning → judge plays on laptop speakers

**Severity:** LOW
**Category:** Design / UX

**Prevention:** Entry screen includes "Headphones strongly recommended" line in the "click to enter" overlay. Project mentions it on Devpost description.

**Phase:** Phase 7 (UX polish)

---

### Pitfall 21: Easter egg references too obscure or too in-your-face

**Severity:** LOW
**Category:** Design (replay value)

**Prevention:** Easter eggs (BTK polaroids, Dahmer freezer, etc.) should be visible in the lighter cone but NOT spotlit. Players who notice = bonus; players who miss = no impact on plot. Don't put them on the critical puzzle path.

**Phase:** Phase 5/7 (Set dressing)

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Hardcode tape audio URLs in components | Ship faster | Refactor pain if generated assets change | ALWAYS for hackathon — no central audio registry needed |
| No tests | Save days | Bugs in submission | ALWAYS for hackathon — playtest instead of unit-test |
| `any` types in TypeScript for R3F refs | Move past type errors | Hidden runtime errors | OK for one-off ref grabs, NEVER for audio/state |
| Single global Zustand store with everything | Fast wiring | Coupling | OK — game is small; one store is fine |
| Inline shader code in component files | Skip build setup | Hard to find/edit | OK — only 2-3 custom shaders expected |
| Skip mobile entirely | Avoid all mobile bugs | Loses some viewers | DO IT — design spec already says desktop-only |
| Generate ElevenLabs audio at build time, not runtime | Ship reliably | Can't dynamically personalize | ALWAYS — see Pitfall 6 |
| Skip multiplayer/save/settings | Cuts massive scope | None for this project | ALWAYS — already explicitly cut in design |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| ElevenLabs TTS | Calling at runtime in browser | Generate at build time via Node script, ship as static .mp3 |
| ElevenLabs Music API | Treating as low-latency | 10–60s latency — generate once, store, never regenerate at runtime |
| ElevenLabs Voice Cloning | Using Flash v2.5 for narrative | Use Eleven Multilingual v2 (or v3) for emotional content; Flash is for chat |
| ElevenLabs API key | Embedding in client bundle | Use only at build time in CI/local; never ship to client |
| Web Audio API | Creating context on page load | Create on user gesture OR resume() on first click |
| PointerLockControls | Letting ESC/re-lock spam break the game | Wrap in try/catch + 1.5s debounce + pause overlay |
| GLTFLoader | Loading on demand per scene | Preload all models at boot via `useGLTF.preload` + `<Preload all />` |
| Vercel deploy | Localhost-only testing | Test on the actual Vercel preview URL (CORS, asset paths, autoplay all behave differently) |
| Sketchfab assets | Using without checking license | Filter to CC0 / CC-BY only; credit in submission |
| Mixamo animations | Mismatched skeleton with custom model | Use Mixamo characters AS the model (don't try to retarget) |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Multiple shadow-casting point lights | FPS drops, fan spin | One shadow light only (the lighter); shadow-mapSize ≤ 1024 | Second shadow-casting light added |
| Re-creating materials per render | GPU memory growth, leak | `useMemo` all materials | After ~5 minutes of play |
| Un-disposed audio buffers | Memory grows, audio crackles | Single global audio cache, dispose on game restart | After 10–15 min playthrough |
| Per-frame state writes to Zustand | React re-renders, FPS drops | Use refs for per-frame data, only commit "events" to store | Always — but invisible until polish phase |
| Large textures (4k+) | Long load, GPU spill | Cap textures at 1024², use KTX2/Basis compression | First load on integrated GPU |
| Loading models at scene transitions | Pop-in / flash | Preload all at boot | Always — every transition |
| Heavy post-processing stack | FPS halves | One pass: vertex jitter + grain + scanlines combined into a single shader | When adding 3rd post-process effect |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| ElevenLabs API key in client bundle | Credit theft, account suspension | Build-time only; never ship key to client |
| Source audio for voice clone uploaded publicly | Voice misuse / clone copied | Don't commit raw source audio to public repo |
| Demo URL visible to all + no rate limit | Abuse | Vercel's default is fine for hackathon traffic; revoke ElevenLabs key after submission window |
| Personal info in tape scripts (real names, real addresses) | PII leak | Use fictitious names/addresses only — Margaret Hollis, fictional building |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| No visible interaction prompts | Player doesn't know what's interactable | Subtle outline glow + "[E] PICK UP" prompt when looking at item |
| Tape audio not skippable | 90s tape, player wants to replay puzzle = forced re-listen | Allow [SPACE] to skip after 5s of playback; [R] to replay |
| Ambiguous lighter battery | Player panics about running out, ruins puzzle pacing | Make lighter "infinite for puzzle pacing" — flicker telegraphs danger, not depletion |
| No save / no replay → bug = restart 15 min in | Player rage-quits before Act 6 | Auto-checkpoint on tape collection (silent, no UI) — load on browser refresh |
| Pointer-lock without warning | Player surprised by mouse capture | "Click to enter — your mouse will be captured" on entry overlay |
| Headphones not advised | Speaker users miss the entire emotional arc | Entry overlay: "Headphones strongly recommended" |
| ESC kills the experience | Player presses ESC, sees raw browser, breaks immersion | Custom pause overlay on ESC, "Click to resume" |

## "Looks Done But Isn't" Checklist

- [ ] **Cold open audio:** Plays in Incognito Chrome on first load? (Autoplay policy check)
- [ ] **All Margaret tapes:** Three distinct registers (scared/real/sweet) sound *audibly different*? Not just "the same voice in different scenes"?
- [ ] **Loop ending:** Identical scream audio file, identical clock framing, immediately recognizable as Act 1?
- [ ] **Lighter flicker:** Looks like a flame, not a sine wave?
- [ ] **Pointer lock:** Press ESC then click to re-lock 5 times rapidly — does the game still respond?
- [ ] **Margaret hunt:** Telegraphed via audio (humming, theme swell) BEFORE she's visible?
- [ ] **Demo video:** Recorded, edited, AND uploaded by Day 6? (Day 7 = buffer for fixes only)
- [ ] **Vercel URL:** Tested in Incognito Chrome, Safari, Firefox? Audio works in all?
- [ ] **Asset preload:** No pop-in or white flash on room transitions?
- [ ] **Memory:** `renderer.info.memory` stable after a full playthrough? (No leaks)
- [ ] **No ElevenLabs API calls at runtime:** Network tab clean during gameplay?
- [ ] **Submission:** Devpost form filled with title, description, video, URL, tags `#ElevenHacks @zeddotdev @elevenlabsio` — at least 12h before deadline?
- [ ] **Easter eggs:** Visible in lighter cone, NOT spotlit? (Visible to those who look, invisible to those who rush)
- [ ] **Headphone warning:** Shown on entry screen?
- [ ] **Playtest with non-team-member:** At least one fresh player has completed the full game by Day 6?

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Autoplay block discovered late | LOW | Add a "click to enter" overlay before any audio; 30 min fix |
| Voice clone sounds robotic | MEDIUM | Re-tune stability/style settings, regenerate worst tapes (1 day if caught by Day 5; project-killer if caught Day 7) |
| FPS tanks from too many lights | MEDIUM | Convert all but lighter to non-shadow-casting; bake static lights into emissive textures (4-6 hours) |
| Memory leak crashing late-game | HIGH | Add global asset cache, dispose unused — could take a full day; if Day 7, add `location.reload()` on loop transition as desperate fix |
| ElevenLabs rate limit hit during demo | LOW (if pre-generated) / CRITICAL (if runtime) | If pre-generated: irrelevant. If runtime: emergency bake all audio to static files, redeploy (1 day) |
| Margaret AI broken on submission day | LOW | Replace with simplest possible scripted patrol (4 waypoints, time-based detection); horror is in audio anyway |
| Loop ending unrecognized | MEDIUM | Add the forced clock-tilt camera move + identical scream audio (3-4 hours) |
| Demo video not recorded by Day 7 | HIGH | Sleepless night; cut corners on edit; submit a less polished video — but submit |
| Submission misses deadline | CRITICAL | Set reminder 24h, 12h, 4h, 1h before deadline; submit a "draft" version 12h before, replace with final near deadline |
| Vercel deploy broken on submission | HIGH | Have backup `npm run preview` link via ngrok ready as last-resort demo |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| 1. Autoplay block | Phase 2 (Audio Foundation) | Audio plays first try in Incognito Chrome |
| 2. Voice uncanny valley | Phase 3 (Voice Direction) | Fresh listener says "she sounds real / haunting" |
| 3. Demo video late | Phase 0 (Schedule) + Phase 7 (Recording) | Scratch cut exists by end Day 4; final cut by end Day 6 |
| 4. Point-light perf cliff | Phase 4 (First Room + Lighting) | 60 FPS sustained on integrated GPU with full apartment loaded |
| 5. R3F memory leaks | Phase 2 (Audio cache) + Phase 4 (Asset cache) | `renderer.info.memory` flat after 15-min playthrough |
| 6. Runtime ElevenLabs calls | Phase 2 (Audio system architecture) | Network tab shows zero `api.elevenlabs.io` requests during gameplay |
| 7. PointerLock breakage | Phase 1 (Player Controls) | ESC + 5 rapid re-locks works without breaking |
| 8. Margaret AI overscope | Phase 6 (Hunt + Loop) | AI complete in ≤ 1 day, scripted patrol only |
| 9. Loop ending falls flat | Phase 6 (Hunt + Loop) | Fresh playtester says "oh shit, no" without prompting |
| 10. Audio polish last | Phase 2 (primitives) + Phase 7 (mix) | All ElevenLabs assets locked by end Day 4 |
| 11. GLTF pop-in | Phase 4 (Asset Pipeline) | No flashes on room transition |
| 12. Lighter flicker fake | Phase 4 (Lighting) | Looks like a flame, no one comments "the flicker is weird" |
| 13. Comic intro tone clash | Phase 5 (Cutscene) | Audio bridges intro → in-game seamlessly |
| 14. Puzzle stuck-points | Phase 5 (Puzzles) + Phase 7 (Playtest) | Fresh player completes without help in <25 min |
| 15. UI text illegible | Phase 4 (Post-processing) | Tape labels readable at 720p |
| 16. Music API bad take | Phase 2/3 (Audio gen) | Theme locked by end Day 3 |
| 17. API key leak | Phase 0 (Setup) + Phase 2 | No key in client bundle, secret scan clean |
| 18. Safari incompat | Phase 7 (Polish) | Tested in Safari Day 6, warning shown if not Chrome |

## Sources

- [React Three Fiber: Performance Pitfalls (official)](https://r3f.docs.pmnd.rs/advanced/pitfalls)
- [React Three Fiber: Scaling Performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance)
- [three.js forum: R3F dispose not working](https://discourse.threejs.org/t/r3f-dispose-not-working-memory-is-not-reduced/47924)
- [GitHub: pmndrs/react-three-fiber WebGLRenderer leaking on unmount #514](https://github.com/pmndrs/react-three-fiber/issues/514)
- [100 three.js performance tips (2026)](https://www.utsubo.com/blog/threejs-best-practices-100-tips)
- [MDN: Autoplay guide for media and Web Audio APIs](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay)
- [Chrome for Developers: Web Audio, Autoplay Policy and Games](https://developer.chrome.com/blog/web-audio-autoplay)
- [MDN: Web Audio API best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)
- [three.js docs: PointerLockControls](https://threejs.org/docs/pages/PointerLockControls.html)
- [GitHub: three.js PointerLockControls error unlocking #20329](https://github.com/mrdoob/three.js/issues/20329)
- [three.js forum: How to avoid PointerLockControls error](https://discourse.threejs.org/t/how-to-avoid-pointerlockcontrols-error/33017)
- [ElevenLabs: Latency Optimization (official)](https://elevenlabs.io/docs/api-reference/reducing-latency)
- [ElevenLabs: Voice Settings](https://elevenlabs.io/docs/speech-synthesis/voice-settings)
- [ElevenLabs: Best Practices for TTS](https://elevenlabs.io/docs/overview/capabilities/text-to-speech/best-practices)
- [How to Make ElevenLabs Sound More Emotional (2026)](https://aitechstackreview.com/blog-elevenlabs-emotional-output.html)
- [Graceful Handling of ElevenLabs API Rate Limits](https://prosperasoft.com/blog/voice-synthesis/elevenlabs/elevenlabs-api-rate-limits/)
- [ElevenLabs: Compose Music API](https://elevenlabs.io/docs/api-reference/music/compose)
- [Devpost: 6 Tips for making a winning hackathon demo video](https://info.devpost.com/blog/6-tips-for-making-a-hackathon-demo-video)
- [Surviving a Game Hackathon: Global Game Jam](https://medium.com/revelry-labs/surviving-a-game-hackathon-like-the-48-hour-global-game-jam-1a2e2e696179)
- [Scope Creep in Videogame Development](https://tonogameconsultants.com/scope-creep/)
- [Rely on Horror: How Indie Devs Are Revolutionizing Horror in 2026](https://www.relyonhorror.com/articles/indie-developers-push-horror-new-extremes-in-2026/)
- [GamesRadar: Indie horror leaning into uncanny uncanniness](https://www.gamesradar.com/games/horror/acclaimed-indie-dev-is-leaning-into-the-uncomfortable-uncanniness-that-comes-from-hyper-realistic-graphics-with-its-ai-centred-horror-game/)
- [SVG: Confusing Horror Game Endings Explained](https://www.svg.com/129926/confusing-horror-game-endings-explained/)
- [R3F: Loading Models tutorial](https://r3f.docs.pmnd.rs/tutorials/loading-models)
- [Wawa Sensei: R3F Loading Screen](https://wawasensei.dev/courses/react-three-fiber/lessons/loading-screen)

---
*Pitfalls research for: Apartment 4B (browser horror, R3F + ElevenLabs, hackathon)*
*Researched: 2026-04-26*
