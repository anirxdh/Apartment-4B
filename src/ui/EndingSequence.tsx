import { useEffect, useState } from "react";
import { Howl } from "howler";
import { useGameStore } from "../state/gameStore";
import jumpscareScream from "../audio/VOXScrm-women_screaming_go_a-Elevenlabs.mp3";

/**
 * Ending sequence — fires the moment the player turns the key in the front door.
 *
 *   1. Hard cut: full-screen Jumpscare.png ramps to view with violent shake.
 *   2. Loud scream stinger fires immediately.
 *   3. After ~2.4s, fade to black + show "Wake again" button.
 *   4. On click → time-loop reset (existing flow).
 */
export function EndingSequence() {
  const endingActive = useGameStore((s) => s.endingActive);
  const incrementLoop = useGameStore((s) => s.incrementLoop);
  const resetForLoop = useGameStore((s) => s.resetForLoop);
  const [phase, setPhase] = useState<"jumpscare" | "fade">("jumpscare");

  useEffect(() => {
    if (!endingActive) {
      setPhase("jumpscare");
      return;
    }
    setPhase("jumpscare");
    const scream = new Howl({
      src: [jumpscareScream],
      volume: 1.0,
      html5: false,
      rate: 1.0,
    });
    scream.play();
    // After 2.4s the jumpscare image dissolves into the black wake screen.
    const t = window.setTimeout(() => setPhase("fade"), 2400);
    return () => {
      window.clearTimeout(t);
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
    <div className={`ending-overlay ending-${phase}`}>
      {phase === "jumpscare" ? (
        <img
          className="jumpscare-image"
          src="/Jumpscare.png"
          alt=""
          draggable={false}
        />
      ) : (
        <div className="ending-content">
          <div className="ending-title">APARTMENT 4B</div>
          <div className="ending-subtitle">2:47 AM</div>
          <button className="ending-wake" onClick={wakeAgain}>
            Wake again
          </button>
          <p className="ending-hint">It always begins at 2:47.</p>
        </div>
      )}
    </div>
  );
}
