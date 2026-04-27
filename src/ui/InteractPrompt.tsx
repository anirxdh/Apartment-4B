import { useGameStore } from "../state/gameStore";

export function InteractPrompt() {
  const interaction = useGameStore((s) => s.activeInteraction);
  if (!interaction) return null;
  return <div className="interact-prompt">{interaction.prompt}</div>;
}
