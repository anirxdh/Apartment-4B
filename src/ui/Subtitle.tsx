import { useAudioStore } from "../state/audioStore";

export function Subtitle() {
  const text = useAudioStore((s) => s.currentSubtitle);
  if (!text) return null;
  return <div className="subtitle">{text}</div>;
}
