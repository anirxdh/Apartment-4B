import { useGameStore } from "../state/gameStore";

export function ControlsHint() {
  const lighterOn = useGameStore((s) => s.lighterOn);
  return (
    <div className="controls-hint">
      WASD · Mouse · ESC pause
      <br />
      F · Lighter{" "}
      <span className={`lighter-state ${lighterOn ? "" : "off"}`}>
        [{lighterOn ? "ON" : "OFF"}]
      </span>
      <br />
      I · Tape Inventory
      <br />
      M · Mute
    </div>
  );
}
