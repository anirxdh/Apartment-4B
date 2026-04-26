import { useGameStore } from "./state/gameStore";
import { StartScreen } from "./ui/StartScreen";
import { GameCanvas } from "./canvas/GameCanvas";
import { Subtitle } from "./ui/Subtitle";
import { PauseOverlay } from "./ui/PauseOverlay";

export function App() {
  const started = useGameStore((s) => s.started);

  return (
    <>
      {started && (
        <>
          <GameCanvas />
          <div className="crosshair" />
          <Subtitle />
          <PauseOverlay />
        </>
      )}
      {!started && <StartScreen />}
    </>
  );
}
