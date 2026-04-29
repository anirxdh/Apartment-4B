import { useEffect } from "react";
import { Howl } from "howler";
import { useGameStore } from "../state/gameStore";
import { usePuzzleStore } from "../state/puzzleStore";
import { useAudioStore } from "../state/audioStore";
import { audioManager } from "../audio/AudioManager";

const DOOR_SLAM_URL = "/audio/sfx/door-slam.mp3";
const THEME_URL = "/audio/music/margaret-theme.mp3";
const HEARTBEAT_URL = "/audio/sfx/heartbeat.mp3";

/**
 * Cross-cutting side effects that fire on game-state changes:
 *   - Entering Apartment 4B → door slams + locks behind player
 *   - Tape 4 collected → Margaret's body disappears + Theme music fades in
 *   - Player picks up the front-door key → Margaret's Theme cuts out and
 *     a heartbeat loop kicks in, escalating in volume and tempo while
 *     the player walks to the front door (footsteps continue from
 *     useGameAudio; the periodic gore/scream stinger is suppressed).
 *
 * Lives outside React render to avoid coupling these triggers to any one
 * component.
 */
export function useSceneFx(active: boolean) {
  useEffect(() => {
    if (!active) return;

    /* ---- Door slam on entering 4B ---- */
    let slamTimer: number | undefined;
    let lastScene = useGameStore.getState().scene;
    const unsubScene = useGameStore.subscribe((s) => {
      if (s.scene === lastScene) return;
      const prev = lastScene;
      lastScene = s.scene;
      if (s.scene === "apt4b" && prev !== "apt4b") {
        // First entry → play the 4-panel entry video. The video itself
        // handles the door-slam SFX at the end of its first panel.
        if (!s.entryVideoComplete) {
          slamTimer = window.setTimeout(() => {
            useGameStore.getState().startEntryVideo();
          }, 300);
        } else {
          // Already seen the entry video — just play the door slam + subtitle
          slamTimer = window.setTimeout(() => {
            audioManager.play("sfx:door-slam-" + Date.now(), DOOR_SLAM_URL, {
              bus: "sfx",
              volume: 1,
            });
            useAudioStore
              .getState()
              .setSubtitle("The door locks behind you. There's no going back.");
            window.setTimeout(
              () => useAudioStore.getState().setSubtitle(null),
              5000,
            );
          }, 600);
        }
      }
    });

    /* ---- Body-disappears + Margaret's Theme on Tape 4 collected ---- */
    let theme: Howl | null = null;
    let lastBodyVisible = usePuzzleStore.getState().bodyVisible;
    const unsubBody = usePuzzleStore.subscribe(
      (s) => s.bodyVisible,
      (bodyVisible) => {
        if (bodyVisible === lastBodyVisible) return;
        lastBodyVisible = bodyVisible;
        if (!bodyVisible && !theme) {
          // Margaret's Theme — slow fade-in, loops at low volume
          theme = new Howl({
            src: [THEME_URL],
            loop: true,
            volume: 0,
            html5: true,
          });
          theme.play();
          theme.fade(0, 0.4, 3000);
        }
      },
    );

    /* ---- Key-in-hand tension build: cut theme music, kick in
            an escalating heartbeat loop. Continues until the
            ending sequence fires or the hook unmounts. ---- */
    let keyHb: Howl | null = null;
    let keyRamp: number | undefined;
    let lastHasKey = usePuzzleStore.getState().hasFrontDoorKey;
    const unsubKey = usePuzzleStore.subscribe(
      (s) => s.hasFrontDoorKey,
      (hasKey) => {
        if (hasKey === lastHasKey) return;
        lastHasKey = hasKey;
        if (!hasKey) return;

        // Cut Margaret's Theme so the heartbeat lands in silence.
        if (theme) {
          const dying = theme;
          theme = null;
          try {
            dying.fade(dying.volume(), 0, 400);
            window.setTimeout(() => dying.unload(), 500);
          } catch {
            dying.unload();
          }
        }

        // Heartbeat loop — starts moderate, ramps up over ~45s.
        keyHb = new Howl({
          src: [HEARTBEAT_URL],
          loop: true,
          volume: 0,
          rate: 1.05,
          html5: true,
        });
        keyHb.play();
        keyHb.fade(0, 0.7, 1200);

        let step = 0;
        const TOTAL_STEPS = 30;
        keyRamp = window.setInterval(() => {
          if (!keyHb) {
            window.clearInterval(keyRamp);
            keyRamp = undefined;
            return;
          }
          step += 1;
          // Ramp volume 0.7 → ~1.0 and rate 1.05 → ~1.6 over the run.
          const progress = Math.min(1, step / TOTAL_STEPS);
          const nextVol = Math.min(1.0, 0.7 + 0.3 * progress);
          const nextRate = 1.05 + 0.55 * progress;
          try {
            keyHb.volume(nextVol);
            keyHb.rate(nextRate);
          } catch {
            /* noop */
          }
          if (step >= TOTAL_STEPS) {
            window.clearInterval(keyRamp);
            keyRamp = undefined;
          }
        }, 1500);
      },
    );

    return () => {
      window.clearTimeout(slamTimer);
      unsubScene();
      unsubBody();
      unsubKey();
      if (keyRamp) window.clearInterval(keyRamp);
      if (keyHb) {
        const dying = keyHb;
        keyHb = null;
        try {
          dying.fade(dying.volume(), 0, 400);
          window.setTimeout(() => dying.unload(), 500);
        } catch {
          dying.unload();
        }
      }
      if (theme) {
        try {
          theme.fade(theme.volume(), 0, 800);
          window.setTimeout(() => theme?.unload(), 900);
        } catch {
          theme.unload();
        }
        theme = null;
      }
    };
  }, [active]);
}
