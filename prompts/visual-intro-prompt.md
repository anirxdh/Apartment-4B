# Apartment 4B — Cold-Open Visual Prompt Pack

Paste-ready prompts for generating the cold-open intro panels in a
**Korean horror webtoon style** (inspired by the visual language of
*Pigpen* by Lee Jong-Kyu — painterly, washed-out, oppressive mundane).

These panels match the four narrator lines that are already baked in
`public/audio/narrator/panel-1.mp3` … `panel-4.mp3`, plus a title card.

---

## Recommended tools

| Job | Best tool | Why |
|---|---|---|
| Static panels | **Gemini (Imagen 4)**, Midjourney v7, ChatGPT Image | Highest fidelity for stylized illustration |
| 5–10s animated panels | **Veo 3**, Sora, Runway Gen-3, Pika | Image-to-video keeps the style locked |

**Workflow:** generate panels 1–4 as stills first → animate panels 3 and 4
(the moment of sleep is the tense beat) → keep panels 1, 2, 5 as stills with
a subtle Ken Burns zoom in your editor.

---

## Output specs

- **Aspect ratio:** 16:9 widescreen
- **Resolution:** 1920×1080 minimum
- **Total intro runtime:** ~30 seconds (4 narrator panels × ~5–7s each + title card)
- **File naming:** `panel-1-bar.png`, `panel-2-phone.png`, `panel-3-couch.png`, `panel-4-asleep.png`, `panel-5-door.png`
- **Storage:** `public/intro/` (create folder; reference from `ColdOpen.tsx` later)

---

## ⭐ MASTER STYLE ANCHOR — paste at the start of EVERY prompt

```
STYLE: Korean horror webtoon illustration, in the visual tradition of Pigpen
by Lee Jong-Kyu. Painterly digital art, heavy ink shadows, washed-out muted
palette dominated by charcoal grey, deep navy, sepia, and dim amber light
sources. High contrast between shadow and the small lit pool. Cinematic
widescreen 16:9 framing. Visible film grain and noise. Oppressive, lonely
atmosphere. Mundane domestic setting rendered with subtle wrongness.
Sparse linework, lots of negative space. Single-panel illustration.
NO text, NO speech bubbles, NO signatures, NO watermarks, NO captions.
```

## 👤 CHARACTER ANCHOR — always include

```
PROTAGONIST: Late-twenties man, slim build, dark messy hair, light stubble,
plain faded grey t-shirt, dark jeans. Visible exhaustion and intoxication —
half-lidded eyes, slack mouth. Always shown from behind, in profile, or
partially in shadow — his face is never fully visible. SAME outfit, SAME
hair, SAME body proportions across all panels.
```

## 🎨 Color palette (use as swatch reference)

| Use | Hex | Description |
|---|---|---|
| Dominant | `#2A2A2A` | Charcoal grey |
| Shadow | `#1B2434` | Deep navy |
| Practical light | `#7C5A3F` | Sepia warm |
| Lighter / lamps / candle | `#A0763A` | Dim amber |
| Walls / wallpaper | `#3B4438` | Sickly green-grey |
| Highlights, faces | `#D8D2C2` | Bone white |
| Wrongness / blood hint | `#5A1818` | Dried garnet (use SPARINGLY) |

## ❌ NEGATIVE PROMPT — always include

```
NEGATIVE: bright colors, vibrant saturation, anime style, manga clean lines,
chibi, cute, smiling, happy, cheerful, modern UI, futuristic, sci-fi, cartoon,
text, words, letters, numbers, signatures, watermarks, captions, dialogue boxes,
multiple panels in one image, comic-book grid, neon, lens flare, color pop
```

---

# 🎬 The 5 panels — locked storyline

Each panel matches the corresponding `public/audio/narrator/panel-N.mp3`.
The narrator monologue is the protagonist's voice in past tense — the
intro is him remembering what he did before falling asleep.

## Panel 1 — *"I had too much to drink tonight."*

**Audio:** `panel-1.mp3` (~3s)

```
[MASTER STYLE ANCHOR]
[CHARACTER ANCHOR]

SCENE: A dim corner booth in a quiet downtown bar at night. The protagonist
slumps over a half-empty whiskey glass, viewed from a low three-quarter
angle from behind. Three empty glasses scattered across the table. A single
warm dim amber pendant lamp directly above him is the only meaningful light.
The rest of the bar dissolves into deep navy shadow. A blurred, faceless
bartender in the far background wipes a glass. Heavy rain streaks visible
on a window behind him. Cinematic noir composition with strong vignette.
The man's posture reads as already too far gone.

[NEGATIVE PROMPT]
```

---

## Panel 2 — *"I left my phone at the bar. I'll get it tomorrow."*

**Audio:** `panel-2.mp3` (~5s)

```
[MASTER STYLE ANCHOR]
[CHARACTER ANCHOR]

SCENE: Tight overhead shot of a smartphone face-down on a worn wooden bar
table. Right next to it: a wet napkin, an empty whiskey glass with melting
ice. A small puddle of condensation. Dim amber light pools tightly around
the phone, the rest of the table fading to navy shadow. In the soft-focus
background through a doorway, the protagonist's silhouette walks away into
a rainy street — just a dark shape against wet pavement smeared with red
neon and yellow streetlights. Cinematic depth of field, painterly grain,
heavy vignette around the corners. The phone is the subject; he is leaving.

[NEGATIVE PROMPT]
```

---

## Panel 3 — *"I came home, fell on the couch."*

**Audio:** `panel-3.mp3` (~3s)

```
[MASTER STYLE ANCHOR]
[CHARACTER ANCHOR]

SCENE: A small dimly-lit studio apartment at night. The protagonist sprawled
face-down on a worn beige fabric couch, one arm hanging limp off the side,
shoes still on his feet. Heavy rain pouring against a single tall window
with blurred city lights smeared outside. In the foreground a coffee table
holds a brass Zippo lighter, an empty glass, and a stack of unopened mail.
A single dim corner lamp casts long oppressive shadows up the wall. A wall
clock visible in the background reads 11:47 PM. Sickly green-grey wallpaper
in the corners. Cinematic wide shot from a low angle near the floor.
Painterly grain. He is unconscious, not asleep.

[NEGATIVE PROMPT]
```

---

## Panel 4 — *"I don't remember falling asleep."*

**Audio:** `panel-4.mp3` (~3s)

```
[MASTER STYLE ANCHOR]
[CHARACTER ANCHOR]

SCENE: Same studio apartment, same couch, same protagonist — but now nearly
black. The corner lamp is OFF (power has cut). Only a single shaft of cold
moonlight cuts through the rain-streaked window across his sleeping body.
Rain heavier now. The wall clock's hands are blurred — frozen between
numbers. SUBTLE WRONGNESS, not obvious: a faint humanoid shadow on the
ceiling above him that the protagonist obviously cannot see. Heavy
shadows, near-monochrome charcoal-and-amber. Painterly grain. Oppressive
silence. The shadow on the ceiling is the only hint.

[NEGATIVE PROMPT]
```

---

## Panel 5 — Title card — "APARTMENT 4B"

**Audio:** *(silence + last beat of music carries over)*

```
[MASTER STYLE ANCHOR]

SCENE: Extreme close-up of an old apartment door labeled "4B" in worn
tarnished brass numbers screwed onto peeling sickly green paint. The brass
numbers catch a single dim amber sconce flickering above the door — light
visible mostly as a hot spot on the upper edge of the "4". Heavy shadows
fill the corridor around the door. A faint thin sliver of warm amber light
leaks from under the door. No text overlay needed — the brass "4B" IS the
title. Cinematic centered composition, painterly grain, heavy vignette.
The door is closed. Something is on the other side.

[NEGATIVE PROMPT]
```

---

# 🎞️ Image-to-video animation prompts

Feed the chosen still into Veo / Sora / Runway with these motion prompts.

### Panel 1 (Bar) — animation
```
INPUT IMAGE: [Panel 1 still]
MOTION: Very slow camera push-in toward the protagonist over 5 seconds.
Ice settles in the glass with a barely perceptible shift. The pendant
lamp swings almost imperceptibly. Rain streaks on the background window
slowly run downward. The bartender does not move. Subtle film grain
pulse. Hold final framing. No music — only ambient bar noise + faint
distant traffic + rain.
DURATION: 5 seconds
```

### Panel 3 (Couch) — animation
```
INPUT IMAGE: [Panel 3 still]
MOTION: Static camera. The protagonist's chest rises and falls once, very
slowly. The corner lamp flickers once, hard, around 2 seconds in. Rain on
the window streaks faster. The wall clock's second hand ticks once, then
twice, then stops. Hold for 2 more seconds in stillness. No dialog. Rain
ambience only.
DURATION: 6 seconds
```

### Panel 4 (Asleep) — animation
```
INPUT IMAGE: [Panel 4 still]
MOTION: Static camera. Total stillness for 1.5 seconds. The shadow on the
ceiling shifts very slightly to the left around the 3-second mark — almost
unnoticeable. The brass lighter on the coffee table catches a brief amber
flash from outside lightning around 4 seconds. Rain intensifies. Hold for
2 more seconds in unbearable silence. The silhouette of "Mrs. Hollis"
should never be explicit — only suggested by the misshapen shadow.
DURATION: 6 seconds
```

### Panel 5 (Title card) — animation
```
INPUT IMAGE: [Panel 5 still]
MOTION: The hallway sconce flickers twice in the first 2 seconds. The
sliver of light from under the door 4B brightens warmly, then DIES out
completely around 4 seconds. Camera holds for 2 more seconds in near-total
darkness. Slow fade to pure black at the end. No music — silence broken
only by the very distant sound of a heavy thud somewhere above.
DURATION: 6 seconds
```

---

# 🔒 Consistency tips (READ BEFORE GENERATING)

1. **ALWAYS** paste Master Style Anchor + Character Anchor first. Never let
   the AI invent the protagonist or invent the style from scratch.
2. **Use the same color palette across every prompt** — even if the AI
   deviates, the anchor pulls it back.
3. **Generate 3–4 variations per panel and pick the most consistent.** Don't
   accept the first result — Pigpen-style consistency is hard to lock.
4. **For animated panels: feed the chosen still as the input image** to the
   image-to-video tool — text-only video prompts will drift in style.
5. **Avoid words/text in the image** — the narrator audio carries the
   monologue; we don't need on-image captions.
6. **For Margaret reveals later in the game (post-cold-open): use a SEPARATE
   prompt pack** — keep her appearance entirely ambiguous in the cold open
   (the shadow on the ceiling in Panel 4 is the only hint allowed).
7. **If the protagonist's appearance drifts between panels:** generate Panel
   1 first, then in subsequent prompts add `"the same man as in the reference
   image"` and pass the Panel 1 still as a reference image input.
8. **Match the wallpaper/couch/lamp from Panel 3 in Panel 4** — the room must
   read as the same room. Same camera angle. Only lighting and the ceiling
   shadow differ.

---

# 📝 Notes for the developer

- Panels 1–4 play in sequence with the corresponding narrator MP3s
  (`panel-1.mp3` through `panel-4.mp3`). The `ColdOpen.tsx` overlay already
  auto-advances on each clip's `onend` event.
- Panel 5 (title card) plays after the last narrator clip ends, with ~3
  seconds of silence before the cold open fades into the gameplay scene.
- **Recommended output split:**
  - Panels 1, 2, 5 → 1920×1080 PNG (still + Ken Burns in CSS)
  - Panels 3, 4 → 5–6s MP4 with subtle motion as described above
- Drop final assets in `public/intro/` and update `ColdOpen.tsx` to render
  them above the captions (or replace the procedural black plate entirely).
- Total budget: ~30 seconds runtime, can stretch to 35s if Panel 5 holds longer.
