import { useEffect } from "react";
import { Howl } from "howler";
import { useGameStore } from "../state/gameStore";

/**
 * Ending sequence — fires when the player turns the front-door key.
 *
 *   1. Hard cut to black (overlay)
 *   2. Scream stinger
 *   3. Fade in to title card "APARTMENT 4B"
 *   4. Tap to wake — back on the couch at 2:47 AM, scene reset, loop count++
 *
 * The looped scream over the title is the viral payoff.
 */
export function EndingSequence() {
  const endingActive = useGameStore((s) => s.endingActive);
  const incrementLoop = useGameStore((s) => s.incrementLoop);
  const resetForLoop = useGameStore((s) => s.resetForLoop);

  useEffect(() => {
    if (!endingActive) return;
    // Play scream immediately
    const scream = new Howl({
      src: ["/audio/sfx/scream.mp3"],
      volume: 0.95,
      html5: false,
    });
    scream.play();
    return () => {
      try {
        scream.stop();
        scream.unload();
      } catch {
        /* noop */
      }
    };
  }, [endingActive]);

  if (!endingActive) return null;

  const wakeAgain = () => {
    incrementLoop();
    resetForLoop();
  };

  return (
    <div className="ending-overlay">
      <div className="ending-flash" />
      <div className="ending-content">
        <div className="ending-title">APARTMENT 4B</div>
        <div className="ending-subtitle">2:47 AM</div>
        <button className="ending-wake" onClick={wakeAgain}>
          Wake again
        </button>
        <p className="ending-hint">It always begins at 2:47.</p>
      </div>
    </div>
  );
}
