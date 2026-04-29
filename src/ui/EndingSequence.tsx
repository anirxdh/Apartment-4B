import { useEffect, useState } from "react";
import { Howl } from "howler";
import { useGameStore } from "../state/gameStore";
import { EndingVideo } from "./EndingVideo";
import { Credits } from "./Credits";
import jumpscareScream from "../audio/VOXScrm-women_screaming_go_a-Elevenlabs.mp3";

/**
 * Ending sequence — fires when one of two things happens:
 *
 *   - endingMode === "story" — player turned the key in the front door:
 *       outro video → jumpscare → credits → landing
 *
 *   - endingMode === "death" — lighter battery hit zero in the dark:
 *       jumpscare → landing (no outro, no credits)
 */
export function EndingSequence() {
  const endingActive = useGameStore((s) => s.endingActive);
  const endingMode = useGameStore((s) => s.endingMode);
  const goToLanding = useGameStore((s) => s.goToLanding);
  const [phase, setPhase] = useState<"outro" | "jumpscare" | "credits">(
    "outro",
  );

  // Reset phase whenever the ending re-activates. Death runs skip
  // straight to the jumpscare beat.
  useEffect(() => {
    if (!endingActive) {
      setPhase("outro");
      return;
    }
    setPhase(endingMode === "death" ? "jumpscare" : "outro");
  }, [endingActive, endingMode]);

  // When we enter the jumpscare phase, fire the scream and auto-advance.
  // Story mode → credits. Death mode → landing.
  useEffect(() => {
    if (!endingActive || phase !== "jumpscare") return;
    const scream = new Howl({
      src: [jumpscareScream],
      volume: 1.0,
      html5: false,
      rate: 1.0,
    });
    scream.play();
    const t = window.setTimeout(() => {
      if (endingMode === "death") {
        goToLanding();
      } else {
        setPhase("credits");
      }
    }, 2400);
    return () => {
      window.clearTimeout(t);
      try {
        scream.stop();
        scream.unload();
      } catch {
        /* noop */
      }
    };
  }, [phase, endingActive, endingMode, goToLanding]);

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
