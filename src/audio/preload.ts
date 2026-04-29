/**
 * Eagerly fetch every tape MP3 in the background once the game starts so
 * that picking up a tape never stalls on network/disk.
 *
 * Why fetch (not Howler preload)? We don't want to spin up Howl
 * instances we won't immediately play — those allocate Web Audio nodes
 * and a decoded buffer per file. A bare `fetch(url, { cache: "force-cache" })`
 * just primes the HTTP cache; Howl instances created later for
 * playback hit a warm cache and load instantly.
 *
 * Errors are intentionally swallowed: preload is best-effort. If a
 * single fetch fails, the corresponding tape will just load on demand.
 */
import { TAPES } from "../world/tapes";

const URLS_TO_PRELOAD: string[] = [
  ...Object.values(TAPES).map((t) => t.audioUrl),
  // Front-door jumpscare scream + Joe's reaction get pulled in too so
  // there's no buffering at the climax.
  "/audio/tapes/joe-reaction.mp3",
  "/audio/sfx/scream.mp3",
  "/audio/sfx/door-slam.mp3",
];

let started = false;

export function preloadGameAudio(): void {
  if (started) return;
  started = true;
  // Stagger the requests slightly so we don't saturate the connection
  // during the cold-open (which is also fetching panel images).
  URLS_TO_PRELOAD.forEach((url, i) => {
    window.setTimeout(() => {
      fetch(url, { cache: "force-cache" }).catch(() => {
        /* best effort */
      });
    }, i * 150);
  });
}
