import { create } from "zustand";

interface AudioState {
  unlocked: boolean;
  currentSubtitle: string | null;
  setUnlocked: (v: boolean) => void;
  setSubtitle: (s: string | null) => void;
}

export const useAudioStore = create<AudioState>((set) => ({
  unlocked: false,
  currentSubtitle: null,
  setUnlocked: (unlocked) => set({ unlocked }),
  setSubtitle: (currentSubtitle) => set({ currentSubtitle }),
}));
