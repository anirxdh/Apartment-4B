import { useGameStore } from "../state/gameStore";
import { useAudioStore } from "../state/audioStore";
import { usePuzzleStore } from "../state/puzzleStore";

/**
 * Persistent guidance shown as a bottom-center subtitle. Hides whenever
 * a tape subtitle is active so the two text layers don't overlap.
 *
 * Phases:
 *   - apt3b              → "go check on her"
 *   - stairs             → "press E to open her door"
 *   - apt4b, no tape-1   → "something is sparkling near the kitchen counter"
 *   - apt4b, has key     → "quickly — find the front door and escape"
 *   - otherwise in 4b    → no banner (player has the breadcrumb they need)
 */
export function GuidanceBanner() {
  const scene = useGameStore((s) => s.scene);
  const tapeSubtitle = useAudioStore((s) => s.currentSubtitle);
  const collected = usePuzzleStore((s) => s.collectedTapes);
  const hasKey = usePuzzleStore((s) => s.hasFrontDoorKey);
  const entryComplete = useGameStore((s) => s.entryVideoComplete);

  if (tapeSubtitle) return null;

  let text: string | null = null;
  if (scene === "apt3b") {
    text = "Mrs. Hollis upstairs in 4B has been crying for nights. Tonight the screams stopped. Go check on her.";
  } else if (scene === "stairs") {
    text = "Apartment 4B is just ahead. Press [E] to open her door.";
  } else if (scene === "apt4b") {
    if (hasKey) {
      text = "Quickly — find the front door and escape this place.";
    } else if (entryComplete && !collected.has("tape-1")) {
      text = "Something is sparkling near the kitchen counter. Check it out.";
    }
  }

  if (!text) return null;
  return <div className="guidance-banner">{text}</div>;
}
