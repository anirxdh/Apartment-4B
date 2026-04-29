import { useEffect } from "react";
import { useAudioStore } from "../state/audioStore";
import { useGameStore } from "../state/gameStore";

/**
 * Press M to toggle global audio mute. Shows a small indicator in the
 * top-right corner; turns red when muted so the player can tell at a
 * glance. Mute preference is persisted across reloads via localStorage.
 *
 * Mute also routes through Howler.mute() so even sounds that ignore the
 * audio bus (like the entry-video Howl) get silenced.
 */
export function MuteToggle() {
  const muted = useAudioStore((s) => s.muted);
  const toggleMute = useAudioStore((s) => s.toggleMute);
  const started = useGameStore((s) => s.started);

  useEffect(() => {
    if (!started) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "KeyM") {
        e.preventDefault();
        toggleMute();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [started, toggleMute]);

  if (!started) return null;

  return (
    <button
      className={`mute-toggle ${muted ? "muted" : ""}`}
      onClick={toggleMute}
      aria-label={muted ? "Unmute" : "Mute"}
      title={muted ? "Unmute (M)" : "Mute (M)"}
    >
      {muted ? "🔇" : "🔊"}
    </button>
  );
}
