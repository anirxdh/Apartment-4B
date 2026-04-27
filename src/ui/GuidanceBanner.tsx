import { useGameStore } from "../state/gameStore";
import { useAudioStore } from "../state/audioStore";

/**
 * Persistent guidance shown as a bottom-center subtitle until the
 * player enters Apartment 4B. Hides whenever a tape subtitle is
 * active so the two text layers don't overlap.
 */
export function GuidanceBanner() {
  const scene = useGameStore((s) => s.scene);
  const tapeSubtitle = useAudioStore((s) => s.currentSubtitle);
  if (scene === "apt4b") return null;
  if (tapeSubtitle) return null;

  const text =
    scene === "apt3b"
      ? "Mrs. Hollis upstairs in 4B has been crying for nights. Tonight the screams stopped. Go check on her."
      : "Apartment 4B is just ahead. Press [E] to open her door.";

  return <div className="guidance-banner">{text}</div>;
}
