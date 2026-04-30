import { useEffect, useRef, useState } from "react";
import { useGameStore } from "../state/gameStore";
import { useAudioStore } from "../state/audioStore";
import { audioManager } from "../audio/AudioManager";
import { armIntroMusic } from "../audio/introMusic";
import bgVideo from "../background_landing_page_video.mp4";

const HOLD_DURATION_MS = 3000;
const DRAIN_DURATION_MS = 450;
// How close (px) the cursor has to get to the button before we swap the
// 3D lighter for the normal OS pointer. A generous buffer makes it
// obvious the user is "approaching" something clickable.
const BUTTON_PROXIMITY = 80;

/**
 * Start screen with HOLD-TO-ENTER. The press-down is a user gesture
 * that unlocks the audio context and starts a 3-second progress fill;
 * release before the fill completes cancels.
 *
 * The 3D lighter follows the mouse and reveals the dark video through
 * a circular spotlight. As the cursor approaches the hold button, the
 * lighter hides and the OS pointer takes over so the user can click
 * with precision.
 */
export function StartScreen() {
  const start = useGameStore((s) => s.start);
  const setUnlocked = useAudioStore((s) => s.setUnlocked);
  const [progress, setProgress] = useState(0);
  const [overButton, setOverButton] = useState(false);
  const [holding, setHolding] = useState(false);
  const holdRef = useRef<{ raf?: number; startedAt?: number; done?: boolean }>({});
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  // Cursor position in viewport pixels — drives both the spotlight mask
  // (a circular hole in the black overlay) and the 3D lighter that
  // follows the mouse. Initialized off-screen so the first frame doesn't
  // flash a centered hole before the user moves the mouse.
  const [mouse, setMouse] = useState({ x: -1000, y: -1000 });

  useEffect(() => {
    armIntroMusic();
  }, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      setMouse({ x: e.clientX, y: e.clientY });
      // Proximity-based cursor swap: if the mouse gets within
      // BUTTON_PROXIMITY px of the button rect, hide the 3D lighter
      // and show the OS pointer instead.
      const btn = buttonRef.current;
      if (btn) {
        const r = btn.getBoundingClientRect();
        const dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right);
        const dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom);
        const dist = Math.hypot(dx, dy);
        setOverButton(dist <= BUTTON_PROXIMITY);
      }
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  // Synchronous hold-start so audio unlock can never block the press.
  const beginHold = (e?: React.PointerEvent<HTMLButtonElement>) => {
    if (holdRef.current.startedAt) return;
    // Capture the pointer so even if the cursor drifts slightly off the
    // button, we keep getting pointermove/pointerup on this element.
    if (e && e.currentTarget?.setPointerCapture) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        /* not all envs support; safe to ignore */
      }
    }
    // Fire-and-forget the audio unlock — don't await it.
    audioManager.unlock().catch(() => undefined);
    setUnlocked(true);
    armIntroMusic();
    holdRef.current.startedAt = performance.now();
    holdRef.current.done = false;
    setHolding(true);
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
    setHolding(false);
    if (holdRef.current.done) return;
    if (holdRef.current.raf) cancelAnimationFrame(holdRef.current.raf);
    holdRef.current.startedAt = undefined;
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
    <div className={`start-screen ${overButton ? "over-button" : ""}`}>
      {/* Looping video — sits behind everything. The spotlight mask above
          covers it in black; only a circle around the cursor reveals it. */}
      <video
        className="start-bg-video"
        src={bgVideo}
        autoPlay
        loop
        muted
        playsInline
      />
      <div
        className="start-bg-spotlight"
        aria-hidden="true"
        style={
          {
            "--mx": `${mouse.x}px`,
            "--my": `${mouse.y}px`,
          } as React.CSSProperties
        }
      />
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
        ref={buttonRef}
        className="cta hold-cta"
        data-holding={holding ? "true" : "false"}
        onPointerDown={(e) => beginHold(e)}
        onPointerUp={cancelHold}
        onPointerCancel={cancelHold}
        onPointerLeave={cancelHold}
        onTouchStart={() => beginHold()}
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
