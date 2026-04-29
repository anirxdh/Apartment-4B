import { create } from "zustand";

/**
 * Lightweight UI feedback channel — used for transient toasts ("Tape
 * acquired") and short-lived screen overlays (pickup-flash on tape
 * collect, jumpscare-prep flash on the front-door interaction).
 *
 * Kept separate from gameStore so transient UI noise doesn't trigger
 * re-renders of game-state subscribers.
 */
interface FeedbackState {
  /** Brief screen flash on tape pickup. */
  pickupFlashKey: number;
  /** Bottom-of-screen toast — `null` when hidden. */
  toast: { id: number; text: string } | null;
  triggerPickupFlash: () => void;
  showToast: (text: string, durationMs: number) => void;
  clearToast: () => void;
}

let toastTimer: number | null = null;

export const useFeedbackStore = create<FeedbackState>((set) => ({
  pickupFlashKey: 0,
  toast: null,
  triggerPickupFlash: () =>
    set((s) => ({ pickupFlashKey: s.pickupFlashKey + 1 })),
  showToast: (text, durationMs) => {
    if (toastTimer) window.clearTimeout(toastTimer);
    const id = Date.now();
    set({ toast: { id, text } });
    toastTimer = window.setTimeout(() => {
      toastTimer = null;
      set({ toast: null });
    }, durationMs);
  },
  clearToast: () => {
    if (toastTimer) window.clearTimeout(toastTimer);
    set({ toast: null });
  },
}));
