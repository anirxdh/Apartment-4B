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
 *       JUMPSCARE → outro video → credits → landing
 *       (jumpscare lands the moment they unlock — element of surprise.)
 *
 *   - endingMode === "death" — lighter battery hit zero in the dark:
 *       jumpscare → landing (no outro, no credits)
 */
export function EndingSequence() {
  const endingActive = useGameStore((s) => s.endingActive);
  const endingMode = useGameStore((s) => s.endingMode);
  const goToLanding = useGameStore((s) => s.goToLanding);
  const [phase, setPhase] = useState<"jumpscare" | "outro" | "credits">(
    "jumpscare",
  );

  // Reset phase whenever the ending re-activates. Both modes start at
  // the jumpscare; the post-jumpscare branch differs.
  useEffect(() => {
    if (!endingActive) {
      setPhase("jumpscare");
      return;
    }
    setPhase("jumpscare");
  }, [endingActive]);

  // Fire the scream stinger when the jumpscare phase enters and decide
  // where to advance. Story → outro. Death → landing.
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
        setPhase("outro");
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

  if (phase === "outro") {
    return (
      <div className="ending-overlay ending-outro">
        <EndingVideo onComplete={() => setPhase("credits")} />
      </div>
    );
  }

  return (
    <div className="ending-overlay ending-credits">
      <Credits onComplete={goToLanding} />
    </div>
  );
}
