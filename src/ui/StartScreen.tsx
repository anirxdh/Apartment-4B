import { useEffect, useRef, useState } from "react";
import { useGameStore } from "../state/gameStore";
import { useAudioStore } from "../state/audioStore";
import { audioManager } from "../audio/AudioManager";
import { armIntroMusic } from "../audio/introMusic";
import bgVideo from "../background_landing_page_video.mp4";

const HOLD_DURATION_MS = 3000;
const DRAIN_DURATION_MS = 450;

/**
 * Start screen with HOLD-TO-ENTER. The press-down is a user gesture that:
 *   - unlocks the audio context
 *   - starts the intro music IMMEDIATELY (before the hold completes)
 *   - begins filling a circular progress ring
 * Releasing before the ring fills cancels — music keeps playing. When the
 * ring completes, the game starts.
 *
 * This pattern is the closest to "automatic" music we can get within
 * browser autoplay policy: the user's first physical contact with the
 * page IS the gesture, and music plays the entire hold duration.
 */
export function StartScreen() {
  const start = useGameStore((s) => s.start);
  const setUnlocked = useAudioStore((s) => s.setUnlocked);
  const [progress, setProgress] = useState(0);
  const holdRef = useRef<{ raf?: number; startedAt?: number; done?: boolean }>({});

  // Try autoplay on mount (works on dev/localhost with high MEI).
  useEffect(() => {
    armIntroMusic();
  }, []);

  const beginHold = async () => {
    if (holdRef.current.startedAt) return;
    await audioManager.unlock();
    setUnlocked(true);
    armIntroMusic();
    holdRef.current.startedAt = performance.now();
    holdRef.current.done = false;
    const tick = () => {
      const startedAt = holdRef.current.startedAt;
      if (!startedAt) return;
      const elapsed = performance.now() - startedAt;
      const pct = Math.min(1, elapsed / HOLD_DURATION_MS);
      setProgress(pct);
      if (pct >= 1) {
        holdRef.current.done = true;
        holdRef.current.startedAt = undefined;
        start();
        return;
      }
      holdRef.current.raf = requestAnimationFrame(tick);
    };
    holdRef.current.raf = requestAnimationFrame(tick);
  };

  const cancelHold = () => {
    if (holdRef.current.done) return;
    if (holdRef.current.raf) cancelAnimationFrame(holdRef.current.raf);
    holdRef.current.startedAt = undefined;
    // Smooth drain back to zero from current progress
    const drainStart = performance.now();
    const fromProgress = progress;
    const drainTick = () => {
      const t = Math.min(1, (performance.now() - drainStart) / DRAIN_DURATION_MS);
      const next = fromProgress * (1 - t);
      setProgress(next);
      if (t < 1 && !holdRef.current.startedAt) {
        holdRef.current.raf = requestAnimationFrame(drainTick);
      }
    };
    holdRef.current.raf = requestAnimationFrame(drainTick);
  };

  return (
    <div className="start-screen">
      {/* Background video — muted, looping, behind the title */}
      <video
        className="start-bg-video"
        src={bgVideo}
        autoPlay
        loop
        muted
        playsInline
      />
      <div className="start-bg-darken" aria-hidden="true" />
      <p className="tagline">A first-person horror mystery</p>
      <h1 className="title-row">
        <span className="title-apt">APARTMENT</span>
        {" "}
        <span className="title-4b">
          <span className="title-pin" aria-hidden="true" />
          4B
        </span>
      </h1>
      <button
        className="cta hold-cta"
        onMouseDown={beginHold}
        onMouseUp={cancelHold}
        onMouseLeave={cancelHold}
        onTouchStart={beginHold}
        onTouchEnd={cancelHold}
        onTouchCancel={cancelHold}
        style={
          {
            "--hold-pct": `${progress * 100}%`,
          } as React.CSSProperties
        }
      >
        <span className="cta-label">Hold the button to enter</span>
        <span className="cta-progress" />
      </button>
      <p className="hint">
        Headphones strongly recommended · Mouse + WASD · ESC to pause · F to toggle lighter
      </p>
    </div>
  );
}
