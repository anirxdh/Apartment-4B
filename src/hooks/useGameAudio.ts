import { useEffect } from "react";
import { Howl } from "howler";
import muscWindUrl from "../audio/MUSCWind-10-second_long,_dark-Elevenlabs.mp3";
import goreUrl from "../audio/GOREMisc-Create_a_terrifying_-Elevenlabs.mp3";
import screamUrl from "../audio/VOXScrm-women_screaming_go_a-Elevenlabs.mp3";
import footstepsUrl from "../audio/FEETHmn-Slow_barefoot_footst-Elevenlabs.mp3";
import { useGameStore } from "../state/gameStore";
import { useAudioStore } from "../state/audioStore";
import { stopIntroMusic } from "../audio/introMusic";

const AMBIENT_VOL = 0.45;
const FOOTSTEPS_VOL = 1.0; // Howler caps individual sounds at 1.0
const GORE_VOL = 0.65;
const SCREAM_VOL = 0.7;
const STINGER_INTERVAL_MS = 60_000; // play gore + scream every 60 seconds

/**
 * Game-loop audio: ambient wind loop, footsteps tied to movement, and
 * gore + scream stingers fired together on a 1-minute interval.
 *
 * All three layers are independent and can play simultaneously.
 *
 * Activates only while `active` is true (game has started).
 */
export function useGameAudio(active: boolean) {
  useEffect(() => {
    if (!active) return;

    // Game has begun — let intro music play 1.5s into gameplay,
    // then crossfade it out as the ambient bed comes up
    const introFadeTimer = window.setTimeout(() => stopIntroMusic(1500), 1500);

    // Opening orientation prompt — shown as a subtitle for ~7s
    useAudioStore
      .getState()
      .setSubtitle(
        "Mrs. Hollis upstairs in 4B has been crying for nights. Tonight the screams stopped. Go check on her.",
      );
    const promptClearTimer = window.setTimeout(
      () => useAudioStore.getState().setSubtitle(null),
      8000,
    );

    /* ---- 1. MUSCWind — continuous ambient loop ---- */
    const ambient = new Howl({
      src: [muscWindUrl],
      loop: true,
      volume: 0,
      html5: true, // streamable, kinder for long loops
    });
    ambient.play();
    ambient.fade(0, AMBIENT_VOL, 1500);

    /* ---- 2. Footsteps — start/stop tied to movement state ---- */
    const footsteps = new Howl({
      src: [footstepsUrl],
      loop: true,
      volume: 0,
    });
    footsteps.play();

    const unsubMoving = useGameStore.subscribe(
      (s) => s.moving,
      (moving) => {
        // Pause respects the game state: never start footsteps while paused.
        const target =
          moving && !useGameStore.getState().paused ? FOOTSTEPS_VOL : 0;
        footsteps.fade(footsteps.volume(), target, target > 0 ? 80 : 120);
      },
    );

    // Also react to pause toggling (so footsteps die immediately on ESC)
    const unsubPaused = useGameStore.subscribe(
      (s) => s.paused,
      (paused) => {
        if (paused) {
          footsteps.fade(footsteps.volume(), 0, 80);
        } else if (useGameStore.getState().moving) {
          footsteps.fade(footsteps.volume(), FOOTSTEPS_VOL, 80);
        }
      },
    );

    /* ---- 3. Gore + scream stingers every 60 seconds ---- */
    const fireStinger = () => {
      if (useGameStore.getState().paused) return;
      // Don't blast the scream over a tape recording or a guidance prompt
      if (useAudioStore.getState().currentSubtitle) return;
      new Howl({ src: [goreUrl], volume: GORE_VOL }).play();
      new Howl({ src: [screamUrl], volume: SCREAM_VOL }).play();
    };
    const stingerTimer = window.setInterval(fireStinger, STINGER_INTERVAL_MS);

    return () => {
      window.clearTimeout(introFadeTimer);
      window.clearTimeout(promptClearTimer);
      unsubMoving();
      unsubPaused();
      window.clearInterval(stingerTimer);
      try {
        ambient.fade(ambient.volume(), 0, 600);
        footsteps.fade(footsteps.volume(), 0, 200);
        window.setTimeout(() => {
          ambient.unload();
          footsteps.unload();
        }, 700);
      } catch {
        ambient.unload();
        footsteps.unload();
      }
    };
  }, [active]);
}
