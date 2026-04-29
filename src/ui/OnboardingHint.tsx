import { useEffect, useState } from "react";
import { useGameStore } from "../state/gameStore";

/**
 * One-shot orientation card — tells the player how to move and points
 * at the fuel meter the very first time they're handed control. Stays
 * up until they actually move (i.e. `moving` flips true once); after
 * that it's gone for the rest of the run.
 *
 * Suppressed during the cold-open intro and the entry video so it
 * doesn't fight the cinematic subtitles.
 */
export function OnboardingHint() {
  const started = useGameStore((s) => s.started);
  const coldOpenComplete = useGameStore((s) => s.coldOpenComplete);
  const showEntryVideo = useGameStore((s) => s.showEntryVideo);
  const moving = useGameStore((s) => s.moving);
  const paused = useGameStore((s) => s.paused);
  const endingActive = useGameStore((s) => s.endingActive);
  const openPuzzle = useGameStore((s) => s.openPuzzle);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (moving) setDismissed(true);
  }, [moving]);

  if (
    !started ||
    !coldOpenComplete ||
    showEntryVideo ||
    endingActive ||
    paused ||
    openPuzzle ||
    dismissed
  ) {
    return null;
  }

  return (
    <div className="onboarding-hint">
      <div className="onboarding-hint-row">
        <span className="onboarding-key">W A S D</span>
        <span className="onboarding-text">to move</span>
      </div>
      <div className="onboarding-hint-row">
        <span className="onboarding-key">F</span>
        <span className="onboarding-text">toggles the lighter</span>
      </div>
      <div className="onboarding-hint-row">
        <span className="onboarding-text onboarding-fuel">
          watch your <strong>FUEL</strong> meter ↑ — when it runs out, you die
        </span>
      </div>
    </div>
  );
}
