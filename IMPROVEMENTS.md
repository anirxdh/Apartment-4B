# Polish pass — uncommitted changes

10 items added on top of the last commit (`7110ffa`). All changes live in the working tree — nothing is committed yet, so you can review the diff and squash/split as you like.

## 1. Error boundary at app root
- **New:** `src/ui/ErrorBoundary.tsx`
- **Edited:** `src/main.tsx`, `src/styles.css`
- Wraps `<App>` in a class component that catches any uncaught render error in the React tree (most likely from a bad mesh or a regenerated `CanvasTexture`) and shows a recovery card with a Reload button instead of a white page.

## 2. localStorage persistence
- **New:** `src/state/persist.ts`
- **Edited:** `src/state/puzzleStore.ts`, `src/state/gameStore.ts`
- `puzzleStore` now rehydrates collected tapes / solved puzzles / `hasFrontDoorKey` / `bodyVisible` from `localStorage["apt4b:puzzle:v1"]` on load, and writes them back on every change (sorted keys + cheap equality check to avoid spam).
- `gameStore.loopCount` is persisted separately under `localStorage["apt4b:game:v1"]` so the time-loop counter survives refreshes.
- Tab close → tab reopen now drops you back at the same loop with the same progress.

## 3. Master mute toggle (M key)
- **New:** `src/ui/MuteToggle.tsx`
- **Edited:** `src/state/audioStore.ts`, `src/App.tsx`, `src/ui/ControlsHint.tsx`, `src/styles.css`
- Press `M` (or click the speaker icon top-right) to toggle global Howler mute. Persisted via `localStorage["apt4b:muted"]` so the setting survives reloads.
- Mute is applied at module load (before any sound plays), so an autoplay-blocked iframe won't blast audio just because the user came back muted.

## 4. Tape-pickup feedback (chime + flash + toast)
- **New:** `src/state/feedbackStore.ts`, `src/ui/PickupFlash.tsx`, `src/ui/Toast.tsx`
- **Edited:** `src/audio/playTape.ts`, `src/canvas/Player.tsx`, `src/App.tsx`, `src/styles.css`
- Picking up a tape now fires:
  - A short repurposed lighter-flick "click" SFX at 0.45 vol, rate 1.4 (sounds like a tape inserting).
  - A 600ms warm radial flash overlay (`<PickupFlash>`).
  - A bottom-screen toast: `"Tape acquired"` (or `"Key acquired"` for the front-door key).
- Same feedback fires on the `key` interaction so the player gets consistent confirmation.

## 5. Audio preload manifest
- **New:** `src/audio/preload.ts`
- **Edited:** `src/App.tsx`
- Once `started=true`, fetches every tape + the climax SFX + door slam in the background with `cache: "force-cache"`, staggered 150ms apart. Subsequent `new Howl({ src })` calls hit a warm HTTP cache and load instantly. Errors are silently swallowed (best-effort).

## 6. SEO / OG / favicon polish
- **Edited:** `index.html`
- Proper title/description, theme-color, color-scheme, OG + Twitter card tags, JSON-LD-ready structure. Favicon uses `Jumpscare.png` for thumbnail consistency. `<noscript>` fallback. Body styles hardened: `overscroll-behavior: none; touch-action: none;` so iOS pinch-zoom doesn't break pointer-lock attempts.

## 7. Hackathon-quality README
- **New:** `README.md`
- Replaces empty/missing README. Covers play instructions, controls table, what's in the game, tech stack, repo layout, audio bake workflow (with env vars), voice audition workflow, build/preview commands, status checklist, license pointer.

## 8. DEV.md architecture notes
- **New:** `DEV.md`
- Walks a future contributor through: the four-store zustand model, the scene/obstacle/trigger config, how to add a tape, audio architecture (Howler bus vs. playTape vs. one-shots, why `html5: true`), procedural textures, cinematic video state machines, ending flow, voice configuration, and known limitations.

## 9. CREDITS.md formalized
- **Edited:** `CREDITS.md`
- Now documents every voice ID + name + role, lists each generated SFX and music bed, calls out procedural-only assets (no glTF/textures imported), keeps the Vectorportal cursor attribution, and closes with the full tech stack + author.

## 10. This file
- **New:** `IMPROVEMENTS.md`
- Reference list of everything in this polish pass so you can review/commit each item independently.

---

## Suggested commit split

If you want to land this as separate atomic commits:

```bash
git add src/ui/ErrorBoundary.tsx src/main.tsx
git commit -m "feat(ui): error boundary at app root"

git add src/state/persist.ts src/state/puzzleStore.ts src/state/gameStore.ts
git commit -m "feat(state): persist puzzle progress + loop count to localStorage"

git add src/state/audioStore.ts src/ui/MuteToggle.tsx src/ui/ControlsHint.tsx src/App.tsx
git commit -m "feat(audio): master mute (M key) with persistent preference"

git add src/state/feedbackStore.ts src/ui/PickupFlash.tsx src/ui/Toast.tsx \
        src/audio/playTape.ts src/canvas/Player.tsx
git commit -m "feat(ui): tape/key pickup feedback — chime, flash, toast"

git add src/audio/preload.ts
git commit -m "perf(audio): preload tapes + climax SFX into HTTP cache on game start"

git add index.html
git commit -m "chore(seo): OG tags, favicon, viewport hardening"

git add README.md DEV.md CREDITS.md IMPROVEMENTS.md
git commit -m "docs: hackathon-quality README + DEV notes + CREDITS"

git add src/styles.css
git commit -m "style: error-boundary, mute, pickup-flash, toast"
```

Or just `git add -A && git commit -m "feat: polish pass"` if you don't care.

## Things I considered but didn't ship

- **Lighter-fuel "1 minute remaining" warning toast** — would need to subscribe to `lighterBattery` and fire at 1/9 of the way through. Stub only.
- **Pause-menu mute slider** — full volume slider instead of just on/off. Cosmetic; the M-key toggle covers the main need.
- **Subtitle typewriter effect** — feels good but slows the player's reading on long Mora cues. Skipped on purpose.
- **Service-worker offline cache** — overkill for a hackathon submission; preload covers 95% of the pain.
- **Analytics / telemetry** — your call whether you want completion-rate data; I left it out so we don't need a privacy-policy disclosure.
