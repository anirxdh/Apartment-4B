import { useEffect } from "react";
import { armIntroMusic } from "../audio/introMusic";

/**
 * Arms the start-screen intro music so it begins playing on the first
 * user gesture (and survives the click that mounts the game scene —
 * playback lives in a singleton outside React lifecycle).
 *
 * The game audio system (useGameAudio) is responsible for fading the
 * intro out once gameplay starts.
 */
export function useIntroMusic(active: boolean) {
  useEffect(() => {
    if (!active) return;
    armIntroMusic();
  }, [active]);
}
