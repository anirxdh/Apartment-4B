import { useEffect, useRef, useState } from "react";
import { Howl } from "howler";
import { useGameStore } from "../state/gameStore";

import img1 from "../intro_video/1.jpg";
import img2 from "../intro_video/2.jpg";
import img3 from "../intro_video/3.jpg";
import img4 from "../intro_video/4.jpg";
import img5 from "../intro_video/5.jpg";
import img6 from "../intro_video/6.jpg";
import img7 from "../intro_video/7.jpg";
import img8 from "../intro_video/8.jpg";

import a1 from "../intro_video/1.mp3";
import a2 from "../intro_video/2.mp3";
import a3 from "../intro_video/3.mp3";
import a4 from "../intro_video/4.mp3";
import a5 from "../intro_video/5.mp3";
import a6 from "../intro_video/6.mp3";
import a7 from "../intro_video/7.mp3"; // scream stinger (no narration)
import a8 from "../intro_video/8.mp3";

interface Panel {
  img: string;
  audio: string;
  caption: string;
}

const PANELS: Panel[] = [
  { img: img1, audio: a1, caption: "Joe had been living alone in apartment 3B for almost six months. As far as he knew, the rest of the building was empty." },
  { img: img2, audio: a2, caption: "It started raining sometime around midnight. Joe didn't notice it begin." },
  { img: img3, audio: a3, caption: "He had been drinking at home all night. He always did, on Tuesdays." },
  { img: img4, audio: a4, caption: "By one in the morning, he had lost the thread of the night entirely." },
  { img: img5, audio: a5, caption: "He could not even remember falling asleep on the couch." },
  { img: img6, audio: a6, caption: "Then it was two." },
  { img: img7, audio: a7, caption: "" }, // scream — no caption
  { img: img8, audio: a8, caption: "When he woke, his phone was nowhere. The lighter on the coffee table was the only thing within reach." },
];

const PANEL_FALLBACK_MS = 4500;
const FLASH_MS = 80; // brief black flash between panels — manga-style snap

/**
 * Cold-open intro: 8 manga panels with hard cuts (no fades) and tape-
 * style subtitles. Auto-advances on each clip's onend. Marks
 * coldOpenComplete when finished.
 */
export function ColdOpen() {
  const started = useGameStore((s) => s.started);
  const coldOpenComplete = useGameStore((s) => s.coldOpenComplete);
  const completeColdOpen = useGameStore((s) => s.completeColdOpen);
  const [index, setIndex] = useState(0);
  const [flashing, setFlashing] = useState(false);
  const soundRef = useRef<Howl | null>(null);

  useEffect(() => {
    if (!started || coldOpenComplete) return;
    let cancelled = false;
    let timeoutId: number | undefined;

    const playPanel = (i: number) => {
      if (cancelled) return;
      if (i >= PANELS.length) {
        completeColdOpen();
        return;
      }
      // Brief manga-style black flash, then hard cut to next panel
      const advance = () => {
        if (cancelled) return;
        setFlashing(true);
        window.setTimeout(() => {
          if (cancelled) return;
          setIndex(i);
          setFlashing(false);
          // Cleanup previous sound, start new
          try {
            soundRef.current?.stop();
            soundRef.current?.unload();
          } catch {
            /* noop */
          }
          const sound = new Howl({
            src: [PANELS[i].audio],
            volume: 1,
            rate: 1.4,
            html5: false,
            onend: () => {
              timeoutId = window.setTimeout(() => playPanel(i + 1), 350);
            },
            onloaderror: () => {
              timeoutId = window.setTimeout(() => playPanel(i + 1), PANEL_FALLBACK_MS);
            },
          });
          soundRef.current = sound;
          sound.play();
        }, FLASH_MS);
      };

      // First panel skips the flash to start clean
      if (i === 0) {
        setIndex(0);
        const sound = new Howl({
          src: [PANELS[0].audio],
          volume: 1,
          rate: 1.4,
          html5: false,
          onend: () => {
            timeoutId = window.setTimeout(() => playPanel(1), 350);
          },
          onloaderror: () => {
            timeoutId = window.setTimeout(() => playPanel(1), PANEL_FALLBACK_MS);
          },
        });
        soundRef.current = sound;
        sound.play();
      } else {
        advance();
      }
    };

    timeoutId = window.setTimeout(() => playPanel(0), 600);

    return () => {
      cancelled = true;
      if (timeoutId) window.clearTimeout(timeoutId);
      try {
        soundRef.current?.stop();
        soundRef.current?.unload();
      } catch {
        /* noop */
      }
    };
  }, [started, coldOpenComplete, completeColdOpen]);

  if (!started || coldOpenComplete) return null;

  const panel = PANELS[index];

  return (
    <div className="cold-open">
      {/* Full-screen panel image — hard cuts only, no fade */}
      <img
        key={index}
        className="cold-open-image"
        src={panel.img}
        alt=""
        draggable={false}
      />
      {/* Tape-style subtitle at the bottom */}
      {panel.caption && (
        <div className="cold-open-subtitle" key={`cap-${index}`}>
          {panel.caption}
        </div>
      )}
      {/* Brief manga-snap flash between panels */}
      {flashing && <div className="cold-open-flash" />}
      <button
        className="cold-open-skip"
        onClick={() => {
          try {
            soundRef.current?.stop();
            soundRef.current?.unload();
          } catch {
            /* noop */
          }
          completeColdOpen();
        }}
      >
        Skip ▸
      </button>
    </div>
  );
}
