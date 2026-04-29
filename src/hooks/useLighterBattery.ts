import { useEffect } from "react";
import { useGameStore } from "../state/gameStore";

const TOTAL_DURATION_S = 600; // 10 minutes
const TICK_MS = 200;

/**
 * Drains the lighter's "fuel" continuously while the player is in active
 * gameplay. Pauses during cold-open, entry video, ending, pause menu,
 * puzzle modals, and whenever the lighter is OFF (player toggled with F).
 *
 * When the battery hits zero, fires the death pathway — short jumpscare
 * cinematic, then back to the landing page.
 */
export function useLighterBattery(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      const s = useGameStore.getState();
      // Skip ticks during any cinematic / paused / modal state OR when
      // the lighter is switched off — fuel only burns while it's lit.
      if (
        !s.coldOpenComplete ||
        s.showEntryVideo ||
        s.endingActive ||
        s.paused ||
        s.openPuzzle ||
        !s.lighterOn
      ) {
        return;
      }
      const decrement = TICK_MS / 1000 / TOTAL_DURATION_S;
      const next = s.lighterBattery - decrement;
      if (next <= 0) {
        s.setLighterBattery(0);
        if (!s.endingActive) {
          s.triggerDeath();
        }
      } else {
        s.setLighterBattery(next);
      }
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [active]);
}
