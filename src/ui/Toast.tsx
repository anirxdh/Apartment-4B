import { useFeedbackStore } from "../state/feedbackStore";

/**
 * Bottom-of-screen toast for transient confirmations ("Tape acquired",
 * "Key acquired", "Door unlocked"). Auto-clears via the feedbackStore
 * timer; we just render whatever's currently set.
 */
export function Toast() {
  const toast = useFeedbackStore((s) => s.toast);
  if (!toast) return null;
  return (
    <div key={toast.id} className="toast">
      {toast.text}
    </div>
  );
}
