import { useEffect, useRef, useState } from "react";
import outroSrc from "../final-outro/outro.mp4";

/**
 * The 6-panel "final outro" video — pre-rendered MP4 (cross-fades,
 * Ken-Burns push, film grain, narrator audio on panels 1/2/3/5, scream
 * on panel 4, ghost on panel 6). Subtitles are NOT burned into the
 * file — we overlay them in HTML using the same `.cold-open-subtitle`
 * style as the cold-open / entry video so the look matches the rest of
 * the game.
 */

interface Cue {
  start: number;
  end: number;
  text: string;
}

// Times are in seconds against the rendered outro.mp4 timeline (v3:
// 0.45s xfades, narrator at 1.25x atempo). Auto-emitted by
// scripts/build-outro-videos.sh — re-paste from its output if you
// re-bake the audio.
const CUES: Cue[] = [
  { start: 0.300, end: 7.118, text: "Joe was puzzled to find himself back on his couch. He noticed the clock was two AM again," },
  { start: 7.418, end: 11.624, text: "the same time he had heard the scream last time." },
  { start: 11.924, end: 18.449, text: "For a moment, he thought it had all been a nightmare — then the sound came again." },
  { start: 21.729, end: 25.914, text: "He started panicking again. Looks like he was not alone." },
  { start: 26.214, end: 31.951, text: "JOE. You are never leaving this place. Never!" },
];

export function EndingVideo({ onComplete }: { onComplete: () => void }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [caption, setCaption] = useState("");

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    v.play().catch(() => {
      /* autoplay block — Skip button still works */
    });

    let raf = 0;
    const tick = () => {
      const t = v.currentTime;
      const cue = CUES.find((c) => t >= c.start && t <= c.end);
      setCaption(cue ? cue.text : "");
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="cold-open ending-video">
      <video
        ref={videoRef}
        className="cold-open-image ending-panel-img"
        src={outroSrc}
        onEnded={onComplete}
        onError={onComplete}
        playsInline
        autoPlay
      />
      {caption && (
        <div className="cold-open-subtitle" key={caption}>
          {caption}
        </div>
      )}
      <button
        className="cold-open-skip"
        onClick={() => {
          try {
            videoRef.current?.pause();
          } catch {
            /* noop */
          }
          onComplete();
        }}
      >
        Skip ▸
      </button>
    </div>
  );
}
