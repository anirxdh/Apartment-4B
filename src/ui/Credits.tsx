import { useEffect } from "react";

const CREDITS_MS = 22000;

const SECTIONS: Array<{ heading?: string; lines: string[] }> = [
  { lines: ["APARTMENT 4B"] },
  { lines: ["a lo-fi horror loop"] },
  { lines: [""] },
  {
    heading: "Voices (ElevenLabs)",
    lines: [
      "Narrator — Jerry B.",
      "Mrs. Hollis — Mora",
      "Joe — Zelda",
    ],
  },
  {
    heading: "Sound & Music (ElevenLabs)",
    lines: [
      "Scream stinger · Door slam · Heartbeat",
      "Lighter flick · Tape hiss",
      "Margaret's Theme",
    ],
  },
  {
    heading: "Built with",
    lines: [
      "Zed · ElevenLabs",
      "Vite · React 18 · TypeScript",
      "React Three Fiber · Three.js · Drei",
      "Howler.js · Zustand",
    ],
  },
  {
    heading: "Cursor",
    lines: ["Vectorportal.com (CC)"],
  },
  {
    heading: "Built by",
    lines: ["anirxdh", "for ElevenHacks 2026"],
  },
  { lines: [""] },
  { lines: ["thank you for playing."] },
];

/**
 * Auto-rolling end credits, shown after the outro+jumpscare. Scrolls
 * itself off-screen over CREDITS_MS, then fires onComplete to return
 * the player to the landing page.
 */
export function Credits({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onComplete, CREDITS_MS);
    return () => window.clearTimeout(t);
  }, [onComplete]);

  return (
    <div className="credits-overlay" onClick={onComplete}>
      <div
        className="credits-roll"
        style={{ animationDuration: `${CREDITS_MS}ms` }}
      >
        {SECTIONS.map((s, i) => (
          <div className="credits-section" key={i}>
            {s.heading && <div className="credits-heading">{s.heading}</div>}
            {s.lines.map((l, j) => (
              <div className="credits-line" key={j}>
                {l}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="credits-skip-hint">click anywhere to skip</div>
    </div>
  );
}
