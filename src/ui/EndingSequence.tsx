import { useEffect, useState } from "react";
import { Howl } from "howler";
import { useGameStore } from "../state/gameStore";
import { EndingVideo } from "./EndingVideo";
import { Credits } from "./Credits";
import jumpscareScream from "../audio/VOXScrm-women_screaming_go_a-Elevenlabs.mp3";

/**
 * Ending sequence — fires the moment the player turns the key in the
 * front door.
 *
 *   1. Outro video — 6-panel narrator + ghost montage (~28s).
 *   2. Jumpscare — full-screen image + scream stinger (~2.4s).
 *   3. Credits — auto-rolling end credits (~22s, click to skip).
 *   4. Landing — return to the start screen (player can replay).
 */
export function EndingSequence() {
  const endingActive = useGameStore((s) => s.endingActive);
  const goToLanding = useGameStore((s) => s.goToLanding);
  const [phase, setPhase] = useState<"outro" | "jumpscare" | "credits">(
    "outro",
  );
  // Reset to outro every time the ending becomes active.
  useEffect(() => {
    if (!endingActive) {
      setPhase("outro");
      return;
    }
    setPhase("outro");
  }, [endingActive]);

  // When we enter the jumpscare phase, fire the scream and auto-advance
  // to credits after a short hold.
  useEffect(() => {
    if (!endingActive || phase !== "jumpscare") return;
    const scream = new Howl({
      src: [jumpscareScream],
      volume: 1.0,
      html5: false,
      rate: 1.0,
    });
    scream.play();
    const t = window.setTimeout(() => setPhase("credits"), 2400);
    return () => {
      window.clearTimeout(t);
      try {
        scream.stop();
        scream.unload();
      } catch {
        /* noop */
      }
    };
  }, [phase, endingActive]);

  if (!endingActive) return null;

  if (phase === "outro") {
    return (
      <div className="ending-overlay ending-outro">
        <EndingVideo onComplete={() => setPhase("jumpscare")} />
      </div>
    );
  }

  if (phase === "jumpscare") {
    return (
      <div className="ending-overlay ending-jumpscare">
        <img
          className="jumpscare-image"
          src="/Jumpscare.png"
          alt=""
          draggable={false}
        />
      </div>
    );
  }

  return (
    <div className="ending-overlay ending-credits">
      <Credits onComplete={goToLanding} />
    </div>
  );
}
