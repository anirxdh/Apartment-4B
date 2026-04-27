import { useEffect, useState } from "react";
import { useGameStore } from "../state/gameStore";
import { usePuzzleStore } from "../state/puzzleStore";
import { useAudioStore } from "../state/audioStore";

const COLORS = ["#7a1010", "#1a4438", "#a0763a", "#1a2a48"]; // dark red / forest / amber / deep blue
const COLOR_NAMES = ["Crimson", "Forest", "Amber", "Indigo"];
const TARGET = [2, 0, 3, 1, 2]; // Amber · Crimson · Indigo · Forest · Amber

/**
 * 5-swatch click-to-cycle color puzzle. Click each swatch to advance
 * its color (4 options). Match the target row → solved.
 *
 * Solving this is OPTIONAL for the front-door key, but flips a flag in
 * puzzleStore that future content (or extra tape gating) can read.
 */
export function ColorMatcher() {
  const openPuzzle = useGameStore((s) => s.openPuzzle);
  const closeModal = useGameStore((s) => s.openPuzzleModal);
  const solvePuzzle = usePuzzleStore((s) => s.solvePuzzle);
  const setSubtitle = useAudioStore((s) => s.setSubtitle);
  const [picks, setPicks] = useState<number[]>([0, 0, 0, 0, 0]);
  // CRITICAL: all hooks must be declared BEFORE any conditional early return
  // (Rules of Hooks). Previously `useState(error)` was below the
  // `if (openPuzzle !== "color-matcher") return null;` early return — when
  // the modal opened the hook count changed and React unmounted the tree,
  // making the modal blank out on click.
  const [error, setError] = useState(false);

  useEffect(() => {
    if (openPuzzle === "color-matcher") {
      setPicks([0, 0, 0, 0, 0]);
      setError(false);
    }
  }, [openPuzzle]);

  useEffect(() => {
    if (openPuzzle !== "color-matcher") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openPuzzle, closeModal]);

  if (openPuzzle !== "color-matcher") return null;

  const cycle = (i: number) =>
    setPicks((p) => p.map((v, idx) => (idx === i ? (v + 1) % COLORS.length : v)));

  const submit = () => {
    const matched = picks.every((v, i) => v === TARGET[i]);
    if (!matched) {
      setError(true);
      window.setTimeout(() => setError(false), 600);
      return;
    }
    solvePuzzle("color-matcher");
    setSubtitle("The panel clicks. Something inside the wall releases.");
    window.setTimeout(() => setSubtitle(null), 4500);
    closeModal(null);
  };

  return (
    <div className="puzzle-modal" onClick={() => closeModal(null)}>
      <div className={`puzzle-card color-card ${error ? "shake" : ""}`} onClick={(e) => e.stopPropagation()}>
        <div className="puzzle-title">Color Panel</div>
        <div className="puzzle-hint">
          Five colors. The pattern is somewhere on her wall — go find it.
        </div>
        <div className="cm-row">
          <div className="cm-label">Enter</div>
          <div className="cm-swatches">
            {picks.map((v, i) => (
              <button
                key={i}
                className="cm-swatch input"
                style={{ background: COLORS[v] }}
                onClick={() => cycle(i)}
                title={COLOR_NAMES[v]}
              />
            ))}
          </div>
        </div>
        <div className="puzzle-actions">
          <button className="puzzle-btn" onClick={submit}>
            Submit
          </button>
          <button className="puzzle-btn ghost" onClick={() => closeModal(null)}>
            Close
          </button>
        </div>
        <div className="puzzle-foot">Click swatches to cycle · ESC to close</div>
      </div>
    </div>
  );
}
