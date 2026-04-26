# Apartment 4B — Design Spec

**Date:** 2026-04-26
**Status:** Approved (brainstorming complete)
**Project:** ElevenHacks hackathon submission — horror game built in Zed using ElevenLabs APIs
**Tagline:** *"You came home drunk. You woke up at 2:47 AM. There was a scream upstairs. There always is."*

---

## 1. Concept

A first-person, lo-fi horror mystery built around a single ElevenLabs voice clone of an elderly woman, **Margaret Hollis**. The player wakes drunk on their couch at 2:47 AM, hears a scream and a thud from Apartment 4B upstairs, and goes to investigate. They find Margaret dead — but the door locks behind them. As they explore the apartment by lighter-light, they listen to six tapes of Margaret's own voice, each containing a clue to a puzzle. Mid-game, her body disappears. The voice they bonded with on the tapes is now hunting them through the apartment. The ending is a time loop: every escape returns the player to their couch at 2:47 AM, with the same scream upstairs.

---

## 2. Plot — Six Acts

### Act 1 — Cold Open (Comic Panels + ElevenLabs Narrator, ~30s)
Static webtoon-style comic panels (Pigpen-inspired) with narrator voiceover:
1. *"I had too much to drink tonight."*
2. *"I left my phone at the bar. I'll get it tomorrow."*
3. *"I came home, fell on the couch."*
4. *"I don't remember falling asleep."*

Fade to black. Time stamp: **2:47 AM.** Heavy rain.

### Act 2 — The Wake (~2 min)
Player wakes on the couch in first-person. Camera sways slightly (drunk effect = also serves as movement tutorial). Wall clock visible: **2:47 AM**. Power is out. Heavy rain. A scream + heavy thud from Apartment 4B above. Player grabs lighter from the coffee table. **No phone.** Climbs the stairs.

### Act 3 — The Body (~3 min)
Door to 4B is cracked open. Player enters. **Margaret is on the kitchen floor. Clearly dead.** The door slams behind player and locks. Player must explore by lighter-light. **Tape 1** sits on the kitchen counter.

### Act 4 — The Tape Chain (~15-20 min, core gameplay)
Six tapes, all in Margaret's voice. Each tape contains a clue used to unlock a container, which contains the next tape.

| Tape | What Margaret says | Clue extracted | Unlocks |
|------|---|---|---|
| 1 | *"Hi, whoever's listening… I'm Margaret. Please listen carefully. Something is wrong in this building. Find Tape 2 by the spice jars."* | Spice rack location | Orientation + Tape 2 |
| 2 | *"I turned 67 last March 14th. No one came. Not even my son."* | **0314** | Medicine cabinet → bedroom key |
| 3 | *"Leroy and I lived here for 40 years. He passed in '98."* | **LEROY** | Diary lock → reveals symbol meanings |
| 4 | *"I keep dreaming of symbols on a wall: a moon, a key, an eye, a flame, a door."* | 🌙🗝️👁️🔥🚪 | Wall safe → Tape 5 |
| 5 | *"Someone's been moving things. I hide letters under the third floorboard from the window."* | Floorboard letters → real building address | Address combo |
| 6 | *(Real voice, no fear)* *"I was Margaret once. I think. I've been so many people I can't remember. The combo is the address."* | Final lockbox combo | **Front door key** |

### Act 5 — Body's Gone (mid-Act 4 trigger, ~1 min)
After Tape 4, player returns to the kitchen for a clue. **Margaret's body is gone.** Lighter flickers harder from now on. Faint humming begins — *the same voice from the tapes*. **Margaret's Theme** (ElevenLabs Music) starts looping at low volume.

### Act 6 — The Hunt + Loop Ending (~5 min + 90s)
Margaret patrols the apartment. Player can hear her humming, occasionally calling player's name in a sweet voice. Player completes the puzzle chain while sneaking, gets the front door key.

**Ending:**
- Player reaches front door, inserts key, turns it
- Reaches for the doorknob
- **JUMPSCARE:** Margaret appears behind player in a full lit reveal, screams
- Hard cut to black
- Sound: clock ticking
- Fade in: player is back on **their couch**, drunk-sway returns, wall clock reads **2:47 AM**, scream from upstairs
- Player can walk again — but every input ends the same way
- Fade to black, title card: **APARTMENT 4B**
- The same scream loops once over the credits

---

## 3. Characters

### Margaret Hollis
**One ElevenLabs voice clone, three emotional registers:**
1. **Scared Margaret** — fragile, whispering (Tapes 1–5)
2. **Real Margaret** — calm, lucid, cold (Tape 6 confession)
3. **Sweet Margaret** — gentle, grandmotherly (in-world calls during the hunt)

The horror = realizing the scared woman the player has bonded with on tapes is the woman now hunting them.

### The Narrator
Separate ElevenLabs voice. Reads the player's monologue during the comic intro panels.

### The Player
Silent protagonist. Just moved into Apartment 3B. Came home drunk tonight. No backstory beyond what the cold open establishes.

---

## 4. Tech Stack

| Layer | Tool | Role |
|-------|------|------|
| **IDE** | **Zed** + Agent Mode | Primary development environment, AI pair-programmer for every system |
| **Game engine** | React Three Fiber + Three.js + Drei | First-person 3D, lighter point-light, room exploration |
| **Audio** | **ElevenLabs JS SDK** | Voice generation (Margaret + Narrator), Music API (theme), SFX (ambience) |
| **Hosting** | Vercel | Public URL for demo + viral video recording |
| **Assets** | Sketchfab (CC-BY), Poly Haven, Mixamo | Free 3D models, textures, character animations |

### Zed-specific usage
- **Agent Mode** scaffolds the R3F scene, audio manager, clue-state machine
- **Edit Predictions** speed up repetitive prop placement and audio wiring
- **Multibuffer** for cross-cutting changes (audio + state + render simultaneously)
- **Inline terminal** for dev server + ElevenLabs CLI calls
- **Git integration** for atomic commits — clean history credits Zed Agent

---

## 5. Visual Aesthetic

**In-game:** PS1/PS2 lo-fi horror with vertex jitter, film grain, CRT scanlines, heavy fog, low-poly Sketchfab assets. Inspired by *Iron Lung*, *Crow Country*, *Faith*. The lighter cone is the only real light source.

**Cold open:** Korean horror webtoon style (Pigpen-inspired). See `prompts/visual-intro-prompt.md` for AI-generation prompts.

---

## 6. ElevenLabs Audio Map

- **1 voice clone** (Margaret) → 3 emotional registers
- **1 narrator voice** (cold open monologue)
- **1 commissioned music piece** ("Margaret's Theme" — slow distorted lullaby via Music API)
- **Ambience layer** — rain, distant building creaks, tape hiss between recordings
- **The signature scream** — one sound used in Acts 2, 6, and the ending loop

---

## 7. Killer-Reference Easter Eggs

Apartment dressing carries real serial-killer references for replay value and viral comments:

| Clue in apartment | Real killer | Why |
|---|---|---|
| Polaroid wall of crossed-out tenants | BTK (Dennis Rader) | Iconic trophy-photo signature |
| Freezer in back room | Jeffrey Dahmer | Universal recognition |
| Pickled jars | Ed Gein | OG horror inspiration |
| Tape labeled "Suitors" | Belle Gunness | Lesser-known = comments fight to identify |
| Letter signed "From Hell" | Jack the Ripper | Easy crowd-pleaser |
| Margaret's MO + theme | Nannie Doss ("Giggling Granny") | Direct DNA for Margaret's character |

---

## 8. Scope — Hard Boundaries

### IN (must ship)
- 3 environments: player's apartment (couch + door), stairs, Margaret's apartment (5 rooms)
- Lighter mechanic with battery limit and tension-based flicker
- 6 collectible tapes with full puzzle chain
- 1 hunting AI (patrol → chase on lighter detection)
- Polaroid wall + freezer + symbol safe + diary + floorboard puzzles
- 7-10 ElevenLabs audio assets
- Comic-style cold open + jumpscare + loop ending
- One ending (the loop)

### OUT (cut without guilt)
- Multiple floors / hallways outside 3B and 4B
- Multiple endings
- Combat / weapons
- Save system
- Settings menu
- Mobile support
- Real-time dynamic name personalization
- Tape 7 (folded into Tape 6)

---

## 9. The Viral Video (60-second cut)

| Time | Beat |
|------|------|
| 0:00 | Comic panels: drunk → couch → sleep |
| 0:10 | Wake. Clock: 2:47 AM. Scream. |
| 0:20 | Body. Door slams. Tape 1. |
| 0:30 | Montage: tapes, lockers, polaroid wall, BTK flash |
| 0:45 | Body gone. Humming starts. |
| 0:50 | Door. Key. Turn. Jumpscare. |
| 0:55 | Cut. Couch. Clock: **2:47 AM**. Scream. |
| 1:00 | Title card: **APARTMENT 4B** |

People will rewind to confirm the clock — that rewind is the algorithm win.

---

## 10. Open Questions / Future Iterations

- Final UI for Tape 4 symbol-order puzzle
- Margaret AI tuning (patrol radius, detection range, hum trigger)
- Loop count: end after 1 loop or 2 (a 2nd loop reinforces the inescapability)?
- Player name input at start — keep for personalization or skip for simplicity?

---

## 11. Approval

Brainstorming approved by user 2026-04-26. Proceeding to GSD project initialization for implementation roadmap.
