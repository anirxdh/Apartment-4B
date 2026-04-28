import { create } from "zustand";

interface AudioState {
  unlocked: boolean;
  currentSubtitle: string | null;
  setUnlocked: (v: boolean) => void;
  /** Show subtitle. Cancels any pending auto-hide. */
  setSubtitle: (s: string | null) => void;
  /** Show subtitle for a fixed duration, then auto-hide. Replaces any prior timer. */
  setSubtitleFor: (s: string, durationMs: number) => void;
}

let hideTimer: number | null = null;

function clearHideTimer() {
  if (hideTimer !== null) {
    window.clearTimeout(hideTimer);
    hideTimer = null;
  }
}

export const useAudioStore = create<AudioState>((set) => ({
  unlocked: false,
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
}));
