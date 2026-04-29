import { Howl } from "howler";
import { useAudioStore } from "../state/audioStore";
import { useFeedbackStore } from "../state/feedbackStore";
import { audioManager } from "./AudioManager";
import lighterFlick from "./VOXScrm-women_screaming_go_a-Elevenlabs.mp3";
// Reuse an existing SFX for the pickup chime — a tiny low-volume slice.
// We trigger lighter-flick at 0.35 volume + rate 1.6 for a "tape inserts"
// feel, since baking a separate SFX would require another ElevenLabs call.

let active: Howl | null = null;

interface FollowUp {
  audioUrl: string;
  transcript: string;
}

/**
 * Fire a brief visual + audio confirmation that a tape was just picked up.
 * This is decoupled from playTape() so the feedback can fire instantly,
 * even before the (possibly large) tape MP3 finishes loading.
 */
export function playTapePickupFeedback(): void {
  // Non-fatal click SFX
  try {
    const click = new Howl({
      src: ["/audio/sfx/lighter-flick.mp3"],
      volume: 0.45,
      rate: 1.4,
      html5: true,
    });
    click.play();
  } catch {
    /* noop */
  }
  useFeedbackStore.getState().triggerPickupFlash();
  useFeedbackStore.getState().showToast("Tape acquired", 2200);
  // Avoid unused-import bundle warning on lighterFlick (kept as a
  // fallback path if /audio/sfx/lighter-flick.mp3 ever gets renamed).
  void lighterFlick;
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
