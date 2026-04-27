import { useGameStore } from "../state/gameStore";

export function TransitionOverlay() {
  const transitioning = useGameStore((s) => s.transitioning);
  return (
    <div
      className={`transition-overlay ${transitioning ? "active" : ""}`}
      aria-hidden="true"
    />
  );
}
