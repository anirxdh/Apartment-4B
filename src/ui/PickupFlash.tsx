import { useFeedbackStore } from "../state/feedbackStore";

/**
 * Brief radial flash overlay that fires whenever the player picks up a
 * tape (or the front-door key). Driven by feedbackStore.pickupFlashKey
 * which increments on every trigger — the changing key restarts the CSS
 * animation cleanly, even if two pickups happen in quick succession.
 */
export function PickupFlash() {
  const flashKey = useFeedbackStore((s) => s.pickupFlashKey);
  if (flashKey === 0) return null;
  return <div key={flashKey} className="pickup-flash" />;
}
