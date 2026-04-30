import { useEffect, useState } from "react";
import { useGameStore } from "../state/gameStore";

type Step = "lighter" | "fuel" | "move" | "done";

/**
 * Three-step orientation card that teaches controls one at a time.
 *   1. F to ignite the lighter — until lighter is on.
 *   2. "Watch your FUEL meter ↑" — for 3 s after ignition.
 *   3. WASD to move — until the player actually moves.
 *
 * Suppressed during cold-open / entry video / pause / puzzle / ending,
 * and held back until the player has engaged pointer-lock so it doesn't
 * collide with the "click to look around" hint.
 */
export function OnboardingHint() {
  const started = useGameStore((s) => s.started);
  const coldOpenComplete = useGameStore((s) => s.coldOpenComplete);
  const showEntryVideo = useGameStore((s) => s.showEntryVideo);
  const lighterOn = useGameStore((s) => s.lighterOn);
  const moving = useGameStore((s) => s.moving);
  const paused = useGameStore((s) => s.paused);
  const endingActive = useGameStore((s) => s.endingActive);
  const openPuzzle = useGameStore((s) => s.openPuzzle);
  const [step, setStep] = useState<Step>("lighter");
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    const update = () => setLocked(document.pointerLockElement !== null);
    document.addEventListener("pointerlockchange", update);
    update();
    return () => document.removeEventListener("pointerlockchange", update);
  }, []);

  useEffect(() => {
    if (step === "lighter" && lighterOn) setStep("fuel");
  }, [lighterOn, step]);

  useEffect(() => {
    if (step !== "fuel") return;
    const t = setTimeout(() => setStep("move"), 3000);
    return () => clearTimeout(t);
  }, [step]);

  useEffect(() => {
    if (step === "move" && moving) setStep("done");
  }, [moving, step]);

  if (
    !started ||
    !coldOpenComplete ||
    showEntryVideo ||
    endingActive ||
    paused ||
    openPuzzle ||
    !locked ||
    step === "done"
  ) {
    return null;
  }

  if (step === "lighter") {
    return (
      <div className="onboarding-hint">
        <div className="onboarding-hint-row">
          <span className="onboarding-key">F</span>
          <span className="onboarding-text">to ignite your lighter</span>
        </div>
      </div>
    );
  }

  if (step === "fuel") {
    return (
      <div className="onboarding-hint onboarding-hint-fuel">
        <div className="onboarding-hint-row">
          <span className="onboarding-text onboarding-fuel">
            watch your <strong>FUEL</strong> meter ↑ — when it runs out, you die
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="onboarding-hint">
      <div className="onboarding-hint-row">
        <span className="onboarding-key">W A S D</span>
        <span className="onboarding-text">to move</span>
      </div>
    </div>
  );
}
