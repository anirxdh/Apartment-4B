import { create } from "zustand";
import { Howler } from "howler";

interface AudioState {
  unlocked: boolean;
  muted: boolean;
  currentSubtitle: string | null;
  setUnlocked: (v: boolean) => void;
  /** Show subtitle. Cancels any pending auto-hide. */
  setSubtitle: (s: string | null) => void;
  /** Show subtitle for a fixed duration, then auto-hide. Replaces any prior timer. */
  setSubtitleFor: (s: string, durationMs: number) => void;
  /** Toggle global Howler mute. */
  toggleMute: () => void;
  setMuted: (m: boolean) => void;
}

let hideTimer: number | null = null;

function clearHideTimer() {
  if (hideTimer !== null) {
    window.clearTimeout(hideTimer);
    hideTimer = null;
  }
}

// Restore mute preference across page loads so the user doesn't have to
// re-mute every refresh.
const MUTE_KEY = "apt4b:muted";
const initialMuted = (() => {
  try {
    return window.localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
})();

export const useAudioStore = create<AudioState>((set) => ({
  unlocked: false,
  muted: initialMuted,
  currentSubtitle: null,
  setUnlocked: (unlocked) => set({ unlocked }),
  setSubtitle: (currentSubtitle) => {
    clearHideTimer();
    set({ currentSubtitle });
  },
  setSubtitleFor: (text, durationMs) => {
    clearHideTimer();
    set({ currentSubtitle: text });
    hideTimer = window.setTimeout(() => {
      hideTimer = null;
      set({ currentSubtitle: null });
    }, durationMs);
  },
  toggleMute: () =>
    set((s) => {
      const next = !s.muted;
      Howler.mute(next);
      try {
        window.localStorage.setItem(MUTE_KEY, next ? "1" : "0");
      } catch {
        /* noop */
      }
      return { muted: next };
    }),
  setMuted: (muted) => {
    Howler.mute(muted);
    try {
      window.localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
    } catch {
      /* noop */
    }
    set({ muted });
  },
}));

// Apply persisted mute to Howler at module load.
Howler.mute(initialMuted);
