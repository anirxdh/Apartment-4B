# Apartment 4B — Visual Intro Prompt Pack

A copy-paste-ready prompt pack for generating the cold-open comic panels (and optional 5–10s animated clips) of the Apartment 4B intro sequence. Designed for **consistent styling** across all panels regardless of which AI tool you use.

---

## How to use this file

1. Pick a tool (see table below)
2. For each panel: copy the **Master Style Anchor** + **Character Anchor** + the **Panel Prompt** + the **Negative Prompt** as ONE single prompt
3. Generate 3–4 variations per panel and keep the most consistent
4. (Optional) Feed the chosen still into an image-to-video tool with the corresponding **Animation Prompt**

### Recommended tools

| Job | Best tool | Why |
|---|---|---|
| Static comic panels | **Gemini (Imagen 4)**, Midjourney v7, ChatGPT Image | Highest fidelity for stylized illustration |
| 5–10s animated panels | **Veo 3**, Sora, Runway Gen-3, Pika | Image-to-video keeps style locked |

### Output specs
- Aspect ratio: **16:9 widescreen**
- Resolution: **1920×1080** minimum
- Total intro length budget: ~60 seconds (5 panels × ~10 s each)

---

## ⭐ Master Style Anchor — paste at the START of EVERY prompt

```
STYLE: Korean horror webtoon illustration, inspired by Lee Jong-Kyu's "Pigpen". Painterly digital art, heavy ink shadows, washed-out muted color palette dominated by charcoal grey, deep navy, sepia, and dim amber light. High contrast between shadow and light. Cinematic widescreen 16:9 framing. Visible film grain and noise. Oppressive, lonely atmosphere. Mundane setting rendered with subtle wrongness. Sparse linework with lots of negative space. Single-panel illustration. NO text, NO speech bubbles, NO signatures, NO watermarks, NO captions.
```

## 👤 Character Anchor — always include for character consistency

```
PROTAGONIST: 28-year-old man, slim build, dark messy hair, unshaven, wearing a faded grey t-shirt and dark jeans. Visible exhaustion and intoxication on his face — half-lidded eyes, slack mouth. Always shown from behind, in profile, or in shadow — his face is never fully clear. Same outfit and same hair across all panels.
```

## 🎨 Color Palette (reference for tools that accept hex/swatch input)

| Use | Hex | Description |
|---|---|---|
| Dominant tone | `#2A2A2A` | Charcoal grey |
| Shadow | `#1B2434` | Deep navy |
| Practical light | `#7C5A3F` | Sepia warm |
| Lighter flame / lamps | `#A0763A` | Dim amber |
| Walls / wallpaper | `#3B4438` | Sickly green-grey |
| Highlights, faces | `#D8D2C2` | Bone white |

## ❌ Negative Prompt — always include at the end

```
NEGATIVE: bright colors, vibrant saturation, anime style, manga, cute, smiling, happy, modern UI, futuristic, sci-fi, cartoon, chibi, text, words, letters, numbers, signatures, watermarks, captions, dialogue boxes, multiple panels, collage, comic book grid, color pop, neon
```

---

# 🎬 Panel-by-Panel Prompts

## Panel 1 — *"I had too much to drink tonight"*

```
[MASTER STYLE ANCHOR]
[CHARACTER ANCHOR]

SCENE: A dim corner booth in a quiet bar at night. The protagonist sits alone slumped over a half-empty glass of whiskey, viewed from a low three-quarter angle from behind. Empty glasses scattered on the table. A single warm dim amber pendant lamp directly above him is the only light source. The rest of the bar fades into deep navy shadow. A blurred bartender visible in the far background. Rain streaks visible on a window behind him. Cinematic noir composition, heavy vignette, painterly grain.

[NEGATIVE PROMPT]
```

## Panel 2 — *"I left my phone at the bar. I'll get it tomorrow."*

```
[MASTER STYLE ANCHOR]
[CHARACTER ANCHOR]

SCENE: Close-up overhead shot looking down at a smartphone face-down on a worn wooden bar table. Next to the phone: a wet napkin, an empty whiskey glass with melting ice. Dim amber light pools tightly around the phone, the rest of the table fades into shadow. In the soft-focus background through a doorway, the protagonist's silhouette walks away into the rainy street — just a dark shape against the wet pavement and city lights. Cinematic depth of field, painterly grain, heavy vignette around the corners.

[NEGATIVE PROMPT]
```

## Panel 3 — *"I came home, fell on the couch."*

```
[MASTER STYLE ANCHOR]
[CHARACTER ANCHOR]

SCENE: A small dimly-lit studio apartment at night. The protagonist sprawled face-down on a worn beige fabric couch, one arm hanging off the side, shoes still on. Heavy rain pouring against a single window with blurred city lights outside. In the foreground, a coffee table holds a brass lighter and a closed book of matches. A single dim lamp in the corner casts long oppressive shadows up the walls. A wall clock visible in the background reads 11:30 PM. Cinematic wide shot from a low angle near the floor. Painterly grain. Sickly green-grey wallpaper.

[NEGATIVE PROMPT]
```

## Panel 4 — *"I don't remember falling asleep."*

```
[MASTER STYLE ANCHOR]
[CHARACTER ANCHOR]

SCENE: Same apartment as before, but now nearly black. The protagonist still on the couch in the same position, completely still. A single shaft of dim amber streetlight cuts through the rain-streaked window. The rain is heavier now. The wall clock's hands are visibly blurred and frozen between numbers. Subtle wrongness: a faint humanoid shadow on the ceiling that the protagonist does not see. Heavy shadows, almost monochrome charcoal-and-amber. Painterly grain. Oppressive silence.

[NEGATIVE PROMPT]
```

## Panel 5 — Title Card — *"APARTMENT 4B"*

```
[MASTER STYLE ANCHOR]

SCENE: Extreme close-up of an old apartment door labeled "4B" in worn tarnished brass numbers. The door is painted a peeling sickly green. A single dim hallway sconce flickers above the door. Heavy shadows fill the corridor. A faint sliver of warm amber light leaks under the door from inside. No text overlay — the brass "4B" numbers are the only typography. Cinematic centered composition, painterly grain, heavy vignette.

[NEGATIVE PROMPT]
```

---

# 🎞️ Image-to-Video Animation Prompts

After generating a still you like, feed it back into Veo / Sora / Runway with these motion prompts for 5–10 second clips.

### Panel 1 (Bar) — animation
```
INPUT IMAGE: [Panel 1 still]
MOTION: Subtle slow camera push-in toward the protagonist over 6 seconds. Ice in the glass slowly settles with a barely-perceptible shift. The pendant lamp swings almost imperceptibly. Rain streaks on the background window slowly run downward. The bartender in the background does not move. Hold the final framing. No music. Ambient bar noise only.
DURATION: 6 seconds
```

### Panel 3 (Couch) — animation
```
INPUT IMAGE: [Panel 3 still]
MOTION: Static camera. The protagonist's chest rises and falls once, very slowly. The lamp in the corner flickers once around 3 seconds in. Rain on the window streaks faster. The wall clock's second hand ticks once, then twice, then stops. Hold for 4 more seconds. No music. Rain ambience only.
DURATION: 8 seconds
```

### Panel 4 (Asleep) — animation
```
INPUT IMAGE: [Panel 4 still]
MOTION: Static camera. Total stillness for 2 seconds. The shadow on the ceiling shifts very slightly to the left around the 3-second mark. The lighter on the coffee table catches a brief amber flash from outside lightning around 5 seconds. Rain intensifies. Hold for 3 more seconds in unbearable silence. No music. Rain only.
DURATION: 8 seconds
```

### Panel 5 (Title card) — animation
```
INPUT IMAGE: [Panel 5 still]
MOTION: The hallway light flickers twice in the first 2 seconds. The light under the door 4B brightens warmly, then dies out completely around 5 seconds. Camera holds for 2 more seconds in near-total darkness. Slow fade to black at the end.
DURATION: 7 seconds
```

---

# 🔒 Consistency Tips (READ BEFORE GENERATING)

1. **ALWAYS paste the Master Style Anchor + Character Anchor first** — never let the AI invent the protagonist or the style from scratch.
2. **Use the same color palette across every prompt** — even if the AI deviates, the anchor pulls it back.
3. **Generate 3–4 variations per panel and pick the most consistent.** Don't accept the first result.
4. **For animated panels: feed the chosen still as the input image** to image-to-video tools — text-only video prompts will drift in style.
5. **Avoid words/text in the image.** Overlay the narrator's monologue text in your video editor (CapCut, DaVinci, Premiere) — not in the AI prompt.
6. **For Margaret reveals later in the game, use a separate prompt pack.** Keep her appearance ambiguous in the cold open — she should never appear in the intro panels at all.
7. **If the protagonist's appearance drifts between panels:** generate panel 1 first, then in subsequent prompts add: *"the same man as in the reference image"* and pass the panel 1 still as a reference.

---

# 📝 Notes for the developer

- These panels play during the first **30 seconds** of the game with ElevenLabs narrator voiceover
- Each panel can be a **still with subtle Ken Burns zoom** OR a **5–10 second video clip**
- **Recommended mix:** Panels 1, 2, 5 as stills (cheaper, faster); Panels 3 and 4 as videos (the moment-of-sleep tension benefits from motion)
- Total intro budget: ~30 seconds runtime, can stretch to 45 if narration breathes
- File naming convention: `panel-1-bar.png`, `panel-3-couch.mp4`, etc.
- Store final assets in `public/intro/` once generated
