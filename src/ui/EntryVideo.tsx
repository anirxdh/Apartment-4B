import { useEffect, useRef, useState } from "react";
import { Howl } from "howler";
import { useGameStore } from "../state/gameStore";

import e1 from "../entry_to_house/1.jpg";
import e2 from "../entry_to_house/2.jpg";
import e3 from "../entry_to_house/3.jpg";
import e4 from "../entry_to_house/4.jpg";

import audio1 from "../entry_to_house/1.mp3";
import audio2 from "../entry_to_house/2.mp3";
import audio3 from "../entry_to_house/3.mp3";
import audio4 from "../entry_to_house/4.mp3";

import doorSlam from "../entry_to_house/1-door-slam.mp3";
import heartbeat from "../entry_to_house/3-heartbeat.mp3";

interface Panel {
  img: string;
  audio: string;
  caption: string;
  /** Optional SFX to fire AT THE END of this panel's narration. */
  endSfx?: string;
  /** Whether the heartbeat ambient should be looping under this panel. */
  heartbeat?: boolean;
}

const PANELS: Panel[] = [
  {
    img: e1,
    audio: audio1,
    caption: "Joe stepped through the door of apartment 4B. Behind him, the lock clicked into place. He didn't hear it.",
    endSfx: doorSlam,
  },
  {
    img: e2,
    audio: audio2,
    caption: "Joe called out into the dark apartment, hoping someone would answer. Nobody did.",
  },
  {
    img: e3,
    audio: audio3,
    caption: "Then he saw her. A woman lay still on the kitchen floor. Blood had pooled across the tile around her. Joe could not look away.",
    heartbeat: true,
  },
  {
    img: e4,
    audio: audio4,
    caption: "He turned back to the door. It would not open. The lock had set behind him. He had to find another way out of this place.",
    heartbeat: true,
  },
];

const FLASH_MS = 80;
const PANEL_FALLBACK_MS = 5000;

/**
 * Plays the 4-panel "entry to house" sequence the FIRST time the player
 * enters Apartment 4B. Hard manga cuts, tape-style subtitles at the
 * bottom, heartbeat ambient under shots 3 + 4, door-slam SFX at the end
 * of shot 1. Player input is blocked while this plays.
 */
export function EntryVideo() {
  const showEntry = useGameStore((s) => s.showEntryVideo);
  const completeEntry = useGameStore((s) => s.completeEntryVideo);
  const [index, setIndex] = useState(0);
  const [flashing, setFlashing] = useState(false);
  const soundRef = useRef<Howl | null>(null);
  const heartbeatRef = useRef<Howl | null>(null);

  useEffect(() => {
    if (!showEntry) return;
    let cancelled = false;
    let timeoutId: number | undefined;
    setIndex(0);

    const playPanel = (i: number) => {
      if (cancelled) return;
      if (i >= PANELS.length) {
        try {
          heartbeatRef.current?.fade(heartbeatRef.current.volume(), 0, 600);
          window.setTimeout(() => heartbeatRef.current?.unload(), 700);
        } catch {
          /* noop */
        }
        completeEntry();
        return;
      }

      const begin = () => {
        if (cancelled) return;
        setIndex(i);
        // Heartbeat: start if needed, stop if not
        const cfg = PANELS[i];
        if (cfg.heartbeat) {
          if (!heartbeatRef.current) {
            const hb = new Howl({
              src: [heartbeat],
              loop: true,
              volume: 0,
              html5: true,
            });
            hb.play();
            hb.fade(0, 0.55, 800);
            heartbeatRef.current = hb;
          }
        } else if (heartbeatRef.current) {
          try {
            heartbeatRef.current.fade(heartbeatRef.current.volume(), 0, 400);
            const hb = heartbeatRef.current;
            heartbeatRef.current = null;
            window.setTimeout(() => hb.unload(), 500);
          } catch {
            /* noop */
          }
        }

        // Cleanup previous narration sound
        try {
          soundRef.current?.stop();
          soundRef.current?.unload();
        } catch {
          /* noop */
        }
        const sound = new Howl({
          src: [cfg.audio],
          volume: 1,
          rate: 1.25,
          html5: true,
          onend: () => {
            // End-of-shot SFX (e.g., door slam after shot 1)
            if (cfg.endSfx) {
              new Howl({ src: [cfg.endSfx], volume: 0.95 }).play();
              timeoutId = window.setTimeout(() => playPanel(i + 1), 1100);
            } else {
              timeoutId = window.setTimeout(() => playPanel(i + 1), 400);
            }
          },
          onloaderror: () => {
            timeoutId = window.setTimeout(() => playPanel(i + 1), PANEL_FALLBACK_MS);
          },
        });
        soundRef.current = sound;
        sound.play();
      };

      if (i === 0) {
        begin();
      } else {
        setFlashing(true);
        window.setTimeout(() => {
          setFlashing(false);
          begin();
        }, FLASH_MS);
      }
    };

    timeoutId = window.setTimeout(() => playPanel(0), 400);

    return () => {
      cancelled = true;
      if (timeoutId) window.clearTimeout(timeoutId);
      try {
        soundRef.current?.stop();
        soundRef.current?.unload();
      } catch {
        /* noop */
      }
      try {
        heartbeatRef.current?.stop();
        heartbeatRef.current?.unload();
        heartbeatRef.current = null;
      } catch {
        /* noop */
      }
    };
  }, [showEntry, completeEntry]);

  if (!showEntry) return null;
  const panel = PANELS[index];

  return (
    <div className="cold-open entry-video">
      <img
        key={index}
        className="cold-open-image"
        src={panel.img}
        alt=""
        draggable={false}
      />
      {panel.caption && (
        <div className="cold-open-subtitle" key={`cap-${index}`}>
          {panel.caption}
        </div>
      )}
      {flashing && <div className="cold-open-flash" />}
      <button
        className="cold-open-skip"
        onClick={() => {
          try {
            soundRef.current?.stop();
            soundRef.current?.unload();
            heartbeatRef.current?.stop();
            heartbeatRef.current?.unload();
            heartbeatRef.current = null;
          } catch {
            /* noop */
          }
          completeEntry();
        }}
      >
        Skip ▸
      </button>
    </div>
  );
}
