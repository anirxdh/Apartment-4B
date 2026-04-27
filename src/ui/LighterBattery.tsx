import { useGameStore } from "../state/gameStore";

/**
 * Thin horizontal bar at the top of the screen showing the lighter's
 * remaining fuel. Color shifts amber → red as it depletes; pulses red
 * when below 15%.
 */
export function LighterBattery() {
  const battery = useGameStore((s) => s.lighterBattery);
  const started = useGameStore((s) => s.started);
  const coldOpenDone = useGameStore((s) => s.coldOpenComplete);

  if (!started || !coldOpenDone) return null;

  const pct = Math.max(0, Math.min(1, battery));
  const critical = pct < 0.15;

  return (
    <div className="lighter-battery">
      <div className="lighter-battery-label">LIGHTER FUEL</div>
      <div className="lighter-battery-track">
        <div
          className={`lighter-battery-fill ${critical ? "critical" : ""}`}
          style={{ width: `${pct * 100}%` }}
        />
      </div>
    </div>
  );
}
