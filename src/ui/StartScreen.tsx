import { useGameStore } from "../state/gameStore";
import { useAudioStore } from "../state/audioStore";
import { audioManager } from "../audio/AudioManager";

export function StartScreen() {
  const start = useGameStore((s) => s.start);
  const setUnlocked = useAudioStore((s) => s.setUnlocked);

  const handleEnter = async () => {
    await audioManager.unlock();
    setUnlocked(true);
    start();
  };

  return (
    <div className="start-screen" onClick={handleEnter}>
      <p className="tagline">A first-person horror mystery</p>
      <h1>APARTMENT 4B</h1>
      <button className="cta" onClick={handleEnter}>
        Press to Enter
      </button>
      <p className="hint">Headphones strongly recommended · Mouse + WASD · ESC to pause</p>
    </div>
  );
}
