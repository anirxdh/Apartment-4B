import { useEffect } from "react";
import { Howl } from "howler";
import muscWindUrl from "../audio/MUSCWind-10-second_long,_dark-Elevenlabs.mp3";
import goreUrl from "../audio/GOREMisc-Create_a_terrifying_-Elevenlabs.mp3";
import screamUrl from "../audio/VOXScrm-women_screaming_go_a-Elevenlabs.mp3";
import footstepsUrl from "../audio/FEETHmn-Slow_barefoot_footst-Elevenlabs.mp3";
import { useGameStore } from "../state/gameStore";
import { useAudioStore } from "../state/audioStore";
import { usePuzzleStore } from "../state/puzzleStore";
import { stopIntroMusic } from "../audio/introMusic";

const AMBIENT_VOL = 0.45;
// Howler clamps a single Howl to volume <= 1.0. We layer two parallel
// instances of the footsteps loop to push perceived loudness ~30%
// above the single-instance ceiling.
const FOOTSTEPS_VOL_PRIMARY = 1.0;
const FOOTSTEPS_VOL_BOOST = 0.3;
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
        "A scream came from the apartment next to you. Then silence. Go check it out.",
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

    /* ---- 2. Footsteps — start/stop tied to movement state.
            Layered: primary at 1.0, booster at 0.3 in lockstep. ---- */
    const footsteps = new Howl({ src: [footstepsUrl], loop: true, volume: 0 });
    const footstepsBoost = new Howl({
      src: [footstepsUrl],
      loop: true,
      volume: 0,
    });
    footsteps.play();
    footstepsBoost.play();

    const fadeFootsteps = (toMoving: boolean) => {
      const target = toMoving ? FOOTSTEPS_VOL_PRIMARY : 0;
      const targetBoost = toMoving ? FOOTSTEPS_VOL_BOOST : 0;
      const ms = toMoving ? 80 : 120;
      footsteps.fade(footsteps.volume(), target, ms);
      footstepsBoost.fade(footstepsBoost.volume(), targetBoost, ms);
    };

    const unsubMoving = useGameStore.subscribe(
      (s) => s.moving,
      (moving) => {
        // Pause respects the game state: never start footsteps while paused.
        const shouldPlay = moving && !useGameStore.getState().paused;
        fadeFootsteps(shouldPlay);
      },
    );

    // Also react to pause toggling (so footsteps die immediately on ESC)
    const unsubPaused = useGameStore.subscribe(
      (s) => s.paused,
      (paused) => {
        if (paused) {
          fadeFootsteps(false);
        } else if (useGameStore.getState().moving) {
          fadeFootsteps(true);
        }
      },
    );

    /* ---- 3. Gore + scream stingers every 60 seconds.
            Suppressed during ALL cinematics (cold open, entry video,
            ending sequence) AND once the player has the front-door
            key — the key-in-hand sequence wants silence except for
            footsteps + heartbeat. ---- */
    const fireStinger = () => {
      const gs = useGameStore.getState();
      if (gs.paused) return;
      if (!gs.coldOpenComplete) return;
      if (gs.showEntryVideo) return;
      if (gs.endingActive) return;
      // Don't blast the scream over a tape recording or guidance prompt.
      if (useAudioStore.getState().currentSubtitle) return;
      // Once the player picks up the key, drop the periodic stingers
      // entirely so the only audio bed is footsteps + escalating
      // heartbeat (handled in useSceneFx).
      if (usePuzzleStore.getState().hasFrontDoorKey) return;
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
        footstepsBoost.fade(footstepsBoost.volume(), 0, 200);
        window.setTimeout(() => {
          ambient.unload();
          footsteps.unload();
          footstepsBoost.unload();
        }, 700);
      } catch {
        ambient.unload();
        footsteps.unload();
        footstepsBoost.unload();
      }
    };
  }, [active]);
}
