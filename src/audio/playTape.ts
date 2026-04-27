import { Howl } from "howler";
import { useAudioStore } from "../state/audioStore";
import { audioManager } from "./AudioManager";

let active: Howl | null = null;

/**
 * Play a tape: ducks the ambient bus, sets the subtitle, plays the
 * voice cue, clears subtitle on completion. Stops any tape already
 * playing so two can't overlap.
 */
export function playTape(audioUrl: string, transcript: string): void {
  if (active) {
    try {
      active.stop();
      active.unload();
    } catch {
      /* noop */
    }
    active = null;
    useAudioStore.getState().setSubtitle(null);
  }

  const sound = new Howl({
    src: [audioUrl],
    volume: 1.0,
    html5: false,
    onload: () => {
      const durMs = sound.duration() * 1000;
      audioManager.duckAmbient(durMs + 600, -14);
      useAudioStore.getState().setSubtitle(transcript);
    },
    onend: () => {
      useAudioStore.getState().setSubtitle(null);
      active = null;
      try {
        sound.unload();
      } catch {
        /* noop */
      }
    },
    onloaderror: (_id, err) => {
      console.error("[playTape] load error:", err);
      useAudioStore.getState().setSubtitle(null);
    },
  });

  active = sound;
  sound.play();
}
