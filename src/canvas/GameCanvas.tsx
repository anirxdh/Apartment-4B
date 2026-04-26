import { Canvas } from "@react-three/fiber";
import { Player } from "./Player";
import { Apt3B } from "./scenes/Apt3B";

export function GameCanvas() {
  return (
    <Canvas
      shadows
      camera={{ fov: 70, near: 0.1, far: 60, position: [0, 1.6, 1.5] }}
      gl={{ antialias: false, powerPreference: "high-performance" }}
    >
      <fog attach="fog" args={["#050505", 4, 16]} />
      <Player />
      <Apt3B />
    </Canvas>
  );
}
