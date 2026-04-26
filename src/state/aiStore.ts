import { create } from "zustand";
import { Vector3 } from "three";

export type AIState = "idle" | "patrol" | "suspect" | "chase" | "lurk";

interface MargaretAIState {
  state: AIState;
  position: Vector3;
  tension: number; // 0..1 — drives lighter flicker amplitude
  setState: (s: AIState) => void;
  setPosition: (p: Vector3) => void;
  setTension: (t: number) => void;
}

export const useAIStore = create<MargaretAIState>((set) => ({
  state: "idle",
  position: new Vector3(0, 0, 0),
  tension: 0,
  setState: (state) => set({ state }),
  setPosition: (position) => set({ position }),
  setTension: (tension) => set({ tension: Math.max(0, Math.min(1, tension)) }),
}));
