/**
 * Intro music controller — uses a plain HTMLAudioElement with the
 * `autoplay` attribute. This is the BEST chance of music actually
 * starting on page load: browsers (especially Chrome on localhost
 * with high Media Engagement Index) sometimes allow autoplay for
 * audio elements even before any user gesture.
 *
 * If autoplay is still blocked (cold visit, Safari, mobile), we fall
 * back to playing on the first user interaction.
 */
import bgUrl from "./Background-intro.mp3";

let el: HTMLAudioElement | null = null;
let armed = false;

const VOLUME = 0.55;

export function armIntroMusic(): void {
  if (!el) {
    el = document.createElement("audio");
    el.src = bgUrl;
    el.loop = true;
    el.preload = "auto";
    el.volume = VOLUME;
    // Attribute form gives the browser the strongest hint
    el.autoplay = true;
    el.setAttribute("autoplay", "");
    document.body.appendChild(el);
  }

  if (armed) return;
  armed = true;

  // Attempt immediate play — may resolve, may reject with NotAllowedError
  const tryPlay = () => el?.play().catch(() => false);
  tryPlay();

  // Fallback: any first user gesture starts playback
  const events: (keyof WindowEventMap)[] = [
    "pointerdown",
    "click",
    "keydown",
    "touchstart",
  ];
  const onInteract = () => {
    tryPlay();
    events.forEach((e) => window.removeEventListener(e, onInteract));
  };
  events.forEach((e) =>
    window.addEventListener(e, onInteract, { passive: true }),
  );
}

export function stopIntroMusic(fadeMs = 900): void {
  if (!el) return;
  const a = el;
  el = null;
  armed = false;
  const startVol = a.volume;
  const startTime = performance.now();
  const tick = () => {
    const t = Math.min(1, (performance.now() - startTime) / fadeMs);
    a.volume = Math.max(0, startVol * (1 - t));
    if (t < 1) {
      requestAnimationFrame(tick);
    } else {
      a.pause();
      a.remove();
    }
  };
  requestAnimationFrame(tick);
}
