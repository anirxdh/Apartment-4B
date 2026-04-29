# Apartment 4B — Ending-Video Visual Prompt Pack

Paste-ready prompts for generating the **ending** panels (the loop reveal —
Joe wakes back on his couch at 2:00 AM and the lady's voice taunts him).
Same Korean horror webtoon style as the cold-open intro so the loop reads
visually: he is back where he started.

These panels match the ending audio:
- `public/audio/tapes/joe-ending.mp3` — *"What? Where am I? Am I back in
  my room? It's the same time… two AM. Just like before. Did I… go back
  in time?"*
- `public/audio/tapes/lady-ending.mp3` — *"JOE. You are never leaving this
  place. Never."* (soft laugh into harder laugh)

> **Note:** in the final cut Joe's voice in this video is being replaced
> by the **narrator** (third-person), but the panel art is still framed
> around Joe's POV so the visual story holds either way.

---

## Recommended tools

| Job | Best tool | Why |
|---|---|---|
| Static panels | **Gemini (Imagen 4)**, Midjourney v7, ChatGPT Image | Highest fidelity for stylized illustration |
| 5–10s animated panels | **Veo 3**, Sora, Runway Gen-3, Pika | Image-to-video keeps the style locked |

**Workflow:** generate panels 1–6 as stills first → animate panels 1, 4, 6
(the wake / scream / laugh beats) → keep 2, 3, 5 as stills with a subtle
Ken Burns push.

---

## Output specs

- **Aspect ratio:** 16:9 widescreen
- **Resolution:** 1920×1080 minimum
- **Total ending runtime:** ~25–30 seconds (6 panels × ~4–5s each)
- **File naming:** `end-1-wake.png`, `end-2-clock.png`, `end-3-relief.png`,
  `end-4-scream.png`, `end-5-shadow.png`, `end-6-lady.png`
- **Storage:** `public/ending/` (create folder; reference from
  `EndingVideo.tsx` later)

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
slack mouth, drained posture. CRITICAL: his EYES ARE NEVER VISIBLE — the
top half of his face is always covered by his messy dark hair falling
across his forehead and brow, OR by deep shadow, OR by an angle that hides
the eyes (from behind, in profile, lower-jaw close-ups, hair-curtained
front shots). Hair partially covers the eyes — not the whole face, just
the upper half from brow to bridge of nose. The lower half of his face
(jaw, mouth, stubble, side of cheek) can be visible and lit. SAME outfit,
SAME hair, SAME body proportions across all panels — IDENTICAL to the
cold-open intro panels.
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
NEGATIVE: photograph, photo, photorealistic, photoreal, realistic, real
person, 3D render, CGI, octane render, unreal engine, DSLR, film still,
hyperrealistic skin, realistic skin texture, real human face, real eyes,
visible eyes, open eyes, eye contact, full face visible, soft focus
portrait photography, bright colors, vibrant saturation, anime cute style,
chibi, cel-shaded anime, smiling, happy, cheerful, modern UI, futuristic,
sci-fi, cartoon, text, words, letters, numbers, signatures, watermarks,
captions, dialogue boxes, multiple panels in one image, comic-book grid,
neon, lens flare, color pop
```

---

# 🎬 The 6 panels — locked storyline

The ending video plays IMMEDIATELY after the front-door jumpscare. Joe
"wakes" back on his own couch — but he is not safe. The clock reads 2:00
AM, the same moment he heard the scream "in his dream". The scream comes
again. The lady's voice taunts him. Smash cut to black.

## Panel 1 — Joe jolts awake on the couch (mirror of intro Panel 3)

**Beat:** the loop reveal. Same couch, same room, same bottle on the table —
but he is sitting up now, lurching forward, breath caught.

```
[MASTER STYLE ANCHOR]
[CHARACTER ANCHOR]

SCENE: The same dim studio living room as the cold-open intro Panel 3 —
SAME worn beige fabric couch, SAME coffee table, SAME sickly green-grey
wallpaper, SAME corner lamp. Joe has just jolted awake — torso lurched
forward off the couch back, one hand braced on the cushion, the other
half-raised toward his face. His mouth is parted in a small silent gasp.
His messy dark hair hangs heavily across his forehead and BROW, fully
covering his eyes — only the slack mouth, jaw, and one cheekbone are lit.
Sweat glints on his neck. The empty wine bottle and half-drunk glass of
water still sit on the low coffee table in front of him, exactly as in
the intro. Crumpled framed photos lining the wall behind the couch. A
single weak amber corner lamp throws a sepia pool across one third of
the frame; the rest drowns in deep navy and charcoal black. A faint cold
blue rim of moonlight bleeds through a window blind at the far edge.
The whole room held in a held breath — silent, still, wrong.

[NEGATIVE PROMPT]
```

---

## Panel 2 — The clock reads 2:00 AM

**Beat:** he turns toward the wall clock. Realization. Same time as the
scream "in his dream".

```
[MASTER STYLE ANCHOR]
[CHARACTER ANCHOR]

SCENE: A small round analogue wall clock hangs on the dim living-room
wall, sharply in focus in the center of the frame. The clock face is the
ONLY clearly readable element — plain off-white dial, thin black Roman
numerals, slim black hands locked at exactly 2:00. Hour hand on II, minute
hand straight up at XII. A thin red second hand frozen mid-tick. Old
brass rim slightly tilted on its nail, hairline crack in the glass.
A weak off-frame lamp throws a soft sepia gradient across the wall around
it; everything else drowns in solid charcoal ink. In the lower-right
foreground, slightly out of focus: the back of Joe's head and one
shoulder, his face turned toward the clock so we see only the side of
his jaw and stubble. His messy dark hair completely covers the brow and
eye area in profile silhouette — no eye visible. The wallpaper behind the
clock is sickly green-grey, marked with faint stains. Absolute stillness.

[NEGATIVE PROMPT]
```

---

## Panel 3 — Brief relief: "it was just a dream"

**Beat:** he exhales, half-laughs at himself, hand to face. The room
LOOKS normal. (Audience knows it isn't.)

```
[MASTER STYLE ANCHOR]
[CHARACTER ANCHOR]

SCENE: Same living room. Joe sitting up on the couch, leaned slightly
back now, one hand pressed flat over the upper half of his face — palm
covering his eyes and brow — as if trying to rub away a nightmare. His
mouth is parted in a small exhale, lips trembling toward a relieved half-
smile that cannot quite form. His messy dark hair falls between his
fingers across his forehead. Lower jaw, mouth, stubble are lit by the
corner lamp; the upper half of his face is doubly hidden by both his hand
AND his hair. Same coffee table, same bottle, same glass. The corner lamp
glows a little warmer here — sepia amber pool slightly larger. The room
reads almost peaceful for the first time in the whole game. SUBTLE
WRONGNESS that the audience may not catch on first viewing: a single
framed photo on the back wall is hanging slightly crookedly, and a
faint humanoid shadow is barely visible bleeding across the ceiling
behind him. Painterly grain.

[NEGATIVE PROMPT]
```

---

## Panel 4 — The scream returns

**Beat:** the same scream from the cold open cuts through the silence.
Joe freezes mid-exhale. The relief shatters.

```
[MASTER STYLE ANCHOR]
[CHARACTER ANCHOR]

SCENE: Same living room, same couch. Joe frozen mid-motion — head snapped
slightly upward toward the ceiling, body rigid, both hands locked on the
cushion edges. His mouth is open in a small horrified gasp. His messy
dark hair falls heavily across the entire upper half of his face, fully
hiding his eyes and brow — only the open slack mouth and the tendons in
his neck are clearly lit. The room itself is the same but the lighting
has shifted — the warm corner lamp has guttered to almost nothing, and a
hard cold cyan-white shaft of light from the window now slashes diagonally
across the couch and across his throat. Heavy ink shadows fill the rest
of the frame. A faint suggestion of motion blur around his collar — he
just flinched. The wall clock visible in the upper background still
reads 2:00. Painterly grain. A single drop of cold sweat traced down his
exposed jaw.

[NEGATIVE PROMPT]
```

---

## Panel 5 — Shadow on the wall behind him

**Beat:** he is no longer alone. A warped humanoid shadow stretches up
the wall behind the couch — but Joe does not see it.

```
[MASTER STYLE ANCHOR]
[CHARACTER ANCHOR]

SCENE: Same living room, low wide three-quarter angle from beside the
couch. Joe in the lower-left foreground, shown from behind and slightly
to the side — the back of his messy dark-haired head, his shoulders
hunched, the side of his stubbled jaw barely catching lamp light. Eyes
NOT visible (back-of-head + hair). On the wall directly behind him: a
tall warped humanoid shadow stretches floor-to-ceiling — too thin, arms
slightly too long, head slightly tilted. The shadow is clearly NOT his
own (his shadow falls in a different direction, smaller, on the side
wall). The corner lamp's amber glow now flickers visibly — the wrong
shadow ripples with it. Joe is staring forward; he has no idea what is
behind him. Painterly grain. The wallpaper is the same sickly green-grey
but now seems to bleed faintly into the shadow. Heavy oppressive negative
space.

[NEGATIVE PROMPT]
```

---

## Panel 6 — The lady reveals herself / final beat

**Beat:** "JOE. You are never leaving this place." A soft laugh. The
shadow has stepped close — a glint of an old woman's face just visible
at the edge of frame, mostly obscured.

```
[MASTER STYLE ANCHOR]
[CHARACTER ANCHOR]

SCENE: Tight three-quarter shot. Joe in the right side of the frame,
shown from the chest up, head turned slightly to the left as if he just
heard a voice directly behind his ear. His messy dark hair fully covers
his eyes and brow — only his slack open mouth and a single tear track on
his cheek catch the light. On the LEFT side of the frame, very close to
him — almost over his shoulder — the suggestion of an old woman's face
emerging out of the shadow. We see only fragments: a single pale wrinkled
hand resting on the back of the couch beside Joe's neck, the lower half
of a thin smiling mouth lit faintly amber, long grey hair falling down
into the dark. Her eyes are NEVER shown — they remain in pure black ink
shadow above her smile. She is impossibly close to him. The corner lamp
has finally died — only cold blue moonlight rakes across the scene. A
single dot of dried garnet on her lower lip — used SPARINGLY. Joe does
not yet know she is there. Painterly grain. Cinematic horror close-up.

[NEGATIVE PROMPT]
```

---

# 🎞️ Image-to-video animation prompts

Feed each chosen still into Veo / Sora / Runway with these motion prompts.

### Panel 1 (Wake) — animation
```
INPUT IMAGE: [Panel 1 still]
MOTION: Static camera. Joe's chest heaves once, hard, in the first
second — a sharp inhale. His shoulders shudder. The corner lamp flickers
once around the 2-second mark. Hold final framing in unbearable silence
for 2 more seconds. No music — only a low ambient room tone and the
faint distant hum of city night through the window.
DURATION: 4 seconds
```

### Panel 4 (Scream returns) — animation
```
INPUT IMAGE: [Panel 4 still]
MOTION: Hold for 0.5 seconds in dead silence. The faint scream from the
cold open returns — distant, muffled, layered. Joe's body remains rigid
but a single faint motion ripple passes through his hair as if a cold
draft hit him. The cold blue shaft of moonlight pulses brighter, then
dimmer. The wall clock's red second hand jerks ONCE backward instead
of forward. Hold for 2 more seconds in raw silence.
DURATION: 5 seconds
```

### Panel 6 (Lady) — animation
```
INPUT IMAGE: [Panel 6 still]
MOTION: Static camera. The lady's pale wrinkled hand on the back of the
couch tightens its grip very slowly across the 5 seconds. Her smiling
mouth widens almost imperceptibly. The cold blue moonlight darkens. A
single soft laugh becomes audible just under the line of dialogue — it
should NOT be lip-synced; her smile only widens. At the 5-second mark,
slow fade to pure black. Hold black for 1 more second of laughter
echoing.
DURATION: 6 seconds
```

---

# 🔒 Consistency tips (READ BEFORE GENERATING)

1. **ALWAYS** paste Master Style Anchor + Character Anchor first.
2. **HAIR OVER EYES IS NON-NEGOTIABLE** — every prompt repeats it. If a
   tool keeps showing eyes, reinforce by adding `"hair completely covering
   eyes and brow"` in the explicit scene description, AND add `visible
   eyes, open eyes, full face visible` to the negative prompt (already in
   the master negative).
3. **Match the room exactly to cold-open Panel 3 / Panel 4** — same couch
   colour, same wallpaper, same coffee table, same lamp position. The loop
   only lands if the audience recognises the room.
4. **Generate 3–4 variations per panel and pick the most consistent.**
5. **Drift-killer:** generate Panel 1 first; once it looks right, feed
   Panel 1 as a reference image into every subsequent prompt and add
   `"the same man as in the reference image, identical hair, identical
   outfit, eyes still hidden by hair"`.
6. **For Panel 6 (the lady):** keep her ABOVE-THE-MOUTH region in pure
   ink shadow. Never let the model render her eyes. If it does, regenerate
   — her eyes being unseeable is the whole horror beat.
7. **No on-image text.** The narrator audio carries all dialogue.

---

# 📝 Notes for the developer

- Panels 1–6 play in sequence after the front-door jumpscare fires. The
  `EndingVideo.tsx` overlay (to be built) advances on each clip's `onend`
  event the same way `EntryVideo.tsx` does.
- Audio mapping (current plan):
  - Panel 1 → narrator: *"Joe woke on the couch. The room was his own.
    The clock read two AM."*
  - Panel 2 → narrator: *"The same time he had heard the scream — in
    his dream."*
  - Panel 3 → narrator: *"For a moment he thought it had all been a
    nightmare."*
  - Panel 4 → cold-open `scream.mp3` returns
  - Panel 5 → narrator: *"He was not alone."*
  - Panel 6 → `lady-ending.mp3` ("JOE. You are never leaving this place.")
- **Recommended output split:**
  - Panels 2, 3, 5 → 1920×1080 PNG (still + Ken Burns push)
  - Panels 1, 4, 6 → 4–6s MP4 with motion as described above
- Drop final assets in `public/ending/` and wire them into `EndingVideo.tsx`.
- Total budget: ~25–30 seconds runtime.
