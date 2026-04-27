import { useEffect } from "react";
import { Howl } from "howler";
import { useGameStore } from "../state/gameStore";
import { usePuzzleStore } from "../state/puzzleStore";
import { useAudioStore } from "../state/audioStore";
import { audioManager } from "../audio/AudioManager";

const DOOR_SLAM_URL = "/audio/sfx/door-slam.mp3";
const THEME_URL = "/audio/music/margaret-theme.mp3";

/**
 * Cross-cutting side effects that fire on game-state changes:
 *   - Entering Apartment 4B → door slams + locks behind player
 *   - Tape 4 collected → Margaret's body disappears + Theme music fades in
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

    return () => {
      window.clearTimeout(slamTimer);
      unsubScene();
      unsubBody();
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
