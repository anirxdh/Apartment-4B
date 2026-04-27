import { Canvas } from "@react-three/fiber";
import {
  EffectComposer,
  Noise,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { Player } from "./Player";
import { Apt3B } from "./scenes/Apt3B";
import { Stairs } from "./scenes/Stairs";
import { Apt4B } from "./scenes/Apt4B";
import { useGameStore } from "../state/gameStore";

export function GameCanvas() {
  const scene = useGameStore((s) => s.scene);

  return (
    <Canvas
      shadows
      camera={{ fov: 70, near: 0.1, far: 60, position: [0, 1.6, 1.5] }}
      gl={{ antialias: false, powerPreference: "high-performance" }}
    >
      <fog attach="fog" args={["#050505", 4, 18]} />
      <Player />
      {scene === "apt3b" && <Apt3B />}
      {scene === "stairs" && <Stairs />}
      {scene === "apt4b" && <Apt4B />}

      {/* Subtle horror grading — light grain + soft vignette only.
          Chromatic aberration removed; was causing a "hazy" smear. */}
      <EffectComposer>
        <Noise opacity={0.06} blendFunction={BlendFunction.OVERLAY} />
        <Vignette eskil={false} offset={0.28} darkness={0.7} />
      </EffectComposer>
    </Canvas>
  );
}
