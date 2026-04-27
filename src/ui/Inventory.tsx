import { useEffect, useState } from "react";
import { usePuzzleStore } from "../state/puzzleStore";
import { TAPES } from "../world/tapes";
import { playTape } from "../audio/playTape";

const ORDERED_IDS = ["tape-1", "tape-2", "tape-3", "tape-4", "tape-5", "tape-6"] as const;

/**
 * Tape inventory — opens with I key. Shows all collected tapes; click
 * any to replay. Esc / I toggles closed.
 */
export function Inventory() {
  const [open, setOpen] = useState(false);
  const collected = usePuzzleStore((s) => s.collectedTapes);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "KeyI") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.code === "Escape" && open) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  const has = (id: string) => collected.has(id as never);

  return (
    <div className="inventory" onClick={() => setOpen(false)}>
      <div className="inventory-card" onClick={(e) => e.stopPropagation()}>
        <div className="inv-header">
          <h2>Tape Recordings</h2>
          <span className="inv-count">
            {collected.size} / {ORDERED_IDS.length}
          </span>
        </div>
        <div className="inv-grid">
          {ORDERED_IDS.map((id) => {
            const tape = TAPES[id];
            const owned = has(id);
            return (
              <button
                key={id}
                className={`inv-tape ${owned ? "owned" : "locked"}`}
                disabled={!owned}
                onClick={() =>
                  owned && playTape(tape.audioUrl, tape.transcript)
                }
              >
                <div className="inv-tape-id">
                  {owned ? id.toUpperCase().replace("-", " ") : "???"}
                </div>
                {owned && (
                  <div className="inv-tape-snippet">
                    "{tape.transcript.slice(0, 60).trim()}…"
                  </div>
                )}
              </button>
            );
          })}
        </div>
        <p className="inv-foot">
          Click a tape to play · I or ESC to close
        </p>
      </div>
    </div>
  );
}
