import { useEffect, useRef, useState } from "react";
import { useGameStore } from "../state/gameStore";
import { usePuzzleStore, type PuzzleId } from "../state/puzzleStore";
import { useAudioStore } from "../state/audioStore";

interface PuzzleConfig {
  title: string;
  hint: string;
  code: string;
  solvedMsg: string;
}

const PUZZLES: Record<string, PuzzleConfig> = {
  "medicine-cabinet": {
    title: "Medicine Cabinet",
    hint: "A faded label reads: ELEVENLABS RX. There's a 6-character keypad.",
    code: "11labs",
    solvedMsg: "The cabinet clicks open. Inside: a single cassette tape.",
  },
  "closet": {
    title: "Closet Lock",
    hint: "Three letters etched into the brass plate. Mrs. Hollis hid her things here.",
    code: "zed",
    solvedMsg: "The closet creaks open. Cold air. Another tape inside.",
  },
  "chest": {
    title: "Wooden Chest",
    hint: "An old brass dial. Four digits — the year Mrs. Hollis was born.",
    code: "1957",
    solvedMsg: "The lid creaks open. A cassette tape rests on faded letters.",
  },
};

export function ComboLock() {
  const openPuzzle = useGameStore((s) => s.openPuzzle);
  const closeModal = useGameStore((s) => s.openPuzzleModal);
  const solvePuzzle = usePuzzleStore((s) => s.solvePuzzle);
  const setSubtitle = useAudioStore((s) => s.setSubtitle);
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (openPuzzle) {
      setValue("");
      setError(false);
      // Defer focus until the modal renders
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [openPuzzle]);

  useEffect(() => {
    if (!openPuzzle) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openPuzzle, closeModal]);

  if (!openPuzzle) return null;
  // The color-matcher puzzle has its own dedicated UI component
  if (openPuzzle === "color-matcher") return null;
  const cfg = PUZZLES[openPuzzle];
  if (!cfg) return null;

  const submit = () => {
    if (value.trim().toLowerCase() === cfg.code.toLowerCase()) {
      solvePuzzle(openPuzzle as PuzzleId);
      setSubtitle(cfg.solvedMsg);
      window.setTimeout(() => setSubtitle(null), 4500);
      closeModal(null);
    } else {
      setError(true);
      window.setTimeout(() => setError(false), 600);
      setValue("");
    }
  };

  return (
    <div className="puzzle-modal" onClick={() => closeModal(null)}>
      <div className={`puzzle-card ${error ? "shake" : ""}`} onClick={(e) => e.stopPropagation()}>
        <div className="puzzle-title">{cfg.title}</div>
        <div className="puzzle-hint">{cfg.hint}</div>
        <input
          ref={inputRef}
          className="puzzle-input"
          type="text"
          value={value}
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
          }}
        />
        <div className="puzzle-actions">
          <button className="puzzle-btn" onClick={submit}>
            Submit
          </button>
          <button className="puzzle-btn ghost" onClick={() => closeModal(null)}>
            Close
          </button>
        </div>
        <div className="puzzle-foot">ESC to close · ENTER to submit</div>
      </div>
    </div>
  );
}
