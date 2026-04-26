import { useEffect } from "react";
import { useGameStore } from "../state/gameStore";

export function PauseOverlay() {
  const paused = useGameStore((s) => s.paused);
  const pause = useGameStore((s) => s.pause);
  const resume = useGameStore((s) => s.resume);
  const restart = useGameStore((s) => s.restart);
  const started = useGameStore((s) => s.started);

  useEffect(() => {
    if (!started) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (paused) resume();
        else pause();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [paused, pause, resume, started]);

  if (!paused) return null;

  return (
    <div className="pause-overlay">
      <div className="menu">
        <button onClick={resume}>Resume</button>
        <button onClick={restart}>Restart</button>
      </div>
    </div>
  );
}
