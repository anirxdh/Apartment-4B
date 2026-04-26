# Apartment 4B

## What This Is

A first-person lo-fi horror mystery game built for the **ElevenHacks hackathon** (sponsored by Zed and ElevenLabs). The player wakes drunk on their couch at 2:47 AM, hears a scream from the apartment upstairs, and investigates by the light of a single lighter. They listen to six tapes — all in one woman's voice — that contain clues to puzzles. Mid-game, her body disappears, and the voice they bonded with on the tapes is now hunting them through the apartment. The ending is a time loop: every escape returns the player to their couch at 2:47 AM.

Built in **Zed** using its built-in AI agent for pair-programming. **ElevenLabs APIs** drive all character voice (TTS + voice cloning), music generation (Margaret's Theme), and signature sound effects.

## Core Value

**Audio IS the game.** Every meaningful beat of fear, bonding, and betrayal lands through ElevenLabs-generated voice. If the audio doesn't carry emotional weight, the game has failed.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Player can navigate Apartment 4B in first-person 3D with a lighter as the only light source
- [ ] Player can collect and listen to 6 progressive audio tapes containing puzzle clues
- [ ] Player can solve a chain of 5 puzzles (medicine cabinet, diary, wall safe, floorboard, final lockbox) using clues extracted from tapes
- [ ] Player experiences the mid-game body-disappears reveal and tone shift
- [ ] Player is hunted by Margaret AI during Act 6 (patrol → chase on detection)
- [ ] Player experiences the time-loop ending: jumpscare → couch → 2:47 AM → same scream
- [ ] Game opens with comic-style narrated intro panels (Pigpen aesthetic)
- [ ] All character voices, music, and signature SFX generated via ElevenLabs
- [ ] Game runs in a modern browser (deployed to Vercel for demo URL)
- [ ] 60-second viral demo video produced for submission

### Out of Scope

- **Multiple endings** — One loop ending hits harder; cuts scope
- **Multiple floors / building exploration outside Apt 3B and 4B** — Tighter scope = polished
- **Combat / weapons** — Pure investigation/hide game; combat dilutes the dread
- **Save system** — 15–20 min playthrough, no save needed
- **Settings menu** — Just a start button + keyboard hint card
- **Mobile support** — Desktop-only, audio + lighter mechanic require headphones + keyboard
- **Real-time dynamic player-name personalization in TTS** — Cut for tech simplicity; loop ending replaces this twist
- **Tape 7** — Folded into Tape 6 for tighter scope

## Context

- **Hackathon constraint:** ElevenHacks rewards "smaller, more polished experiences" over ambitious unfinished ones. Scope is the discipline.
- **Aesthetic choice:** PS1/PS2 lo-fi horror (Iron Lung, Crow Country, Faith) is on-trend in 2026 horror gaming. Looks like a deliberate style, not a budget compromise. Lets sound design carry more weight.
- **ElevenLabs role:** One voice clone (Margaret) in three emotional registers — scared (Tapes 1–5), real (Tape 6), sweet (in-world hunt) — is the entire emotional arc. Plus a narrator voice for the cold open and a Music API piece ("Margaret's Theme").
- **Visual intro:** Comic panels generated via Gemini/Imagen/Veo using the prompt pack at `prompts/visual-intro-prompt.md`. Avoids hand-drawing in hackathon time.
- **Easter eggs:** Apartment dressing references real serial killers (Nannie Doss for Margaret, BTK polaroids, Dahmer freezer, Ed Gein jars, Belle Gunness "Suitors" tape, Jack the Ripper letter) — designed to fuel pause-and-zoom comments on the demo video.
- **Reference design doc:** `docs/superpowers/specs/2026-04-26-apartment-4b-design.md` (committed) — full plot, tape chain, viral video beat sheet.
- **Build approach:** **Forking existing starter codebases is encouraged.** R3F first-person templates, ElevenLabs sample apps, and horror-game starter repos on GitHub are all fair game. Faster to ship, fewer bugs, more time for polish.

## Constraints

- **Tech stack:** React + Three.js + React Three Fiber + Drei — required for web/URL demo and Zed compatibility (TypeScript)
- **IDE:** Zed (with Agent Mode) — hackathon eligibility
- **Audio provider:** ElevenLabs — hackathon eligibility
- **Hosting:** Vercel — instant deploy + shareable demo URL
- **Timeline:** Hackathon-scope. Polish over ambition. Ship a complete tight experience.
- **Deliverable:** Playable web build at a public URL + a 60-second viral-style demo video tagged `#ElevenHacks @zeddotdev @elevenlabsio`

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Web (Three.js + R3F) over Unity | Speed + Zed/TypeScript compatibility + URL demo for judging | — Pending |
| PS1 lo-fi aesthetic over hi-fi 3D | Ships in hackathon time + on-trend for viral horror (Iron Lung lineage) | — Pending |
| One ending (the time loop) over two | Tighter scope + sharper thematic punch ("there is no escape") | — Pending |
| Single voice clone for Margaret in 3 emotional registers | The horror mechanic IS the same-voice betrayal — one clone, three configs | — Pending |
| Comic-panel intro over animated cutscene | Generatable via AI image tools, fits Pigpen webtoon tone, cheap to iterate | — Pending |
| 6 tapes (Tape 7 folded into Tape 6) | Cuts a Tape that didn't earn its scope; same payoff in fewer parts | — Pending |
| Use Sketchfab/Mixamo/Poly Haven for 3D assets (CC-BY/CC0) | Industry-standard, legal, frees time for audio + puzzle polish | — Pending |
| Fork existing R3F/horror starter codebases instead of scaffolding from scratch | Saves hackathon hours, fewer bugs, more time for polish | — Pending |
| Use Quality model profile (Opus on heavy agents) | Better first-pass work = less rework = fewer total tokens | — Pending |

---
*Last updated: 2026-04-26 after initialization*
