import { useGameStore } from "./state/gameStore";
import { StartScreen } from "./ui/StartScreen";
import { GameCanvas } from "./canvas/GameCanvas";
import { Subtitle } from "./ui/Subtitle";
import { PauseOverlay } from "./ui/PauseOverlay";
import { LockHint } from "./ui/LockHint";
import { ControlsHint } from "./ui/ControlsHint";
import { InteractPrompt } from "./ui/InteractPrompt";
import { TransitionOverlay } from "./ui/TransitionOverlay";
import { ComboLock } from "./ui/ComboLock";
import { ColorMatcher } from "./ui/ColorMatcher";
import { EntryVideo } from "./ui/EntryVideo";
import { LighterBattery } from "./ui/LighterBattery";
import { useLighterBattery } from "./hooks/useLighterBattery";
import { ColdOpen } from "./ui/ColdOpen";
import { EndingSequence } from "./ui/EndingSequence";
import { Inventory } from "./ui/Inventory";
import { GuidanceBanner } from "./ui/GuidanceBanner";
import { OnboardingHint } from "./ui/OnboardingHint";
import { MuteToggle } from "./ui/MuteToggle";
import { PickupFlash } from "./ui/PickupFlash";
import { Toast } from "./ui/Toast";
import { useGameAudio } from "./hooks/useGameAudio";
import { useSceneFx } from "./hooks/useSceneFx";
import { useEffect } from "react";
import { preloadGameAudio } from "./audio/preload";

export function App() {
  const started = useGameStore((s) => s.started);

  // In-game audio: ambient wind loop + footsteps + 60s gore/scream stingers
  useGameAudio(started);
  // Side effects: door slam on entry, body-disappears + Margaret's Theme
  useSceneFx(started);
  // Lighter fuel countdown — runs out in 10 minutes → death + restart
  useLighterBattery(started);
  // Prime the HTTP cache for tapes + climax audio so pickups never stall.
  useEffect(() => {
    if (started) preloadGameAudio();
  }, [started]);

  return (
    <>
      {started && (
        <>
          <GameCanvas />
          <div className="crosshair" />
          <LockHint />
          <ControlsHint />
          <InteractPrompt />
          <Subtitle />
          <TransitionOverlay />
          <ComboLock />
          <ColorMatcher />
          <ColdOpen />
          <EntryVideo />
          <EndingSequence />
          <Inventory />
          <GuidanceBanner />
          <OnboardingHint />
          <LighterBattery />
          <MuteToggle />
          <PickupFlash />
          <Toast />
          <PauseOverlay />
        </>
      )}
      {!started && <StartScreen />}
    </>
  );
}
