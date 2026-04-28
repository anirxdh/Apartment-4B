import { Howl } from "howler";
import { useAudioStore } from "../state/audioStore";
import { audioManager } from "./AudioManager";

let active: Howl | null = null;

interface FollowUp {
  audioUrl: string;
  transcript: string;
}

/**
 * Play a tape: ducks the ambient bus, sets the subtitle, plays the
 * voice cue, clears subtitle on completion. Stops any tape already
 * playing so two can't overlap.
 *
 * Optional `followUp` chains a second voice cue (used for Joe's
 * "wait... what?" reaction after Mrs. Hollis's identity reveal).
 */
export function playTape(
  audioUrl: string,
  transcript: string,
  followUp?: FollowUp,
): void {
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
      if (followUp) {
        // Brief pause then fire the reaction line.
        window.setTimeout(() => playReaction(followUp), 600);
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

function playReaction(reaction: FollowUp): void {
  const sound = new Howl({
    src: [reaction.audioUrl],
    volume: 1.0,
    html5: false,
    onload: () => {
      const durMs = sound.duration() * 1000;
      audioManager.duckAmbient(durMs + 400, -10);
      useAudioStore.getState().setSubtitle(reaction.transcript);
    },
    onend: () => {
      useAudioStore.getState().setSubtitle(null);
      try {
        sound.unload();
      } catch {
        /* noop */
      }
    },
    onloaderror: () => {
      useAudioStore.getState().setSubtitle(null);
    },
  });
  active = sound;
  sound.play();
}
