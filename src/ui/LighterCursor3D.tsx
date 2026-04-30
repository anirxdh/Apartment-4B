import { Canvas } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { Suspense } from "react";
import { ZippoLighter } from "../canvas/ZippoLighter";

/**
 * Tiny 3D Zippo lighter that follows the mouse on the start screen.
 * Replaces the 2D cursor PNG. Held at a fixed 3/4 angle so the body,
 * lid, hinge, flint wheel, and flame all read at a glance.
 *
 * Environment HDRI gives the polished chrome surfaces the variation
 * they need to read as real chrome rather than a flat grey box.
 */
export function LighterCursor3D({
  x,
  y,
  hidden = false,
}: {
  x: number;
  y: number;
  hidden?: boolean;
}) {
  if (hidden) return null;
  return (
    <div
      className="lighter-cursor-3d"
      style={{
        transform: `translate3d(${x}px, ${y}px, 0)`,
      }}
      aria-hidden
    >
      <Canvas
        camera={{ fov: 32, near: 0.05, far: 5, position: [0, 0, 0.42] }}
        gl={{ antialias: true, alpha: true, premultipliedAlpha: false }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.4} color="#e8e8e8" />
          {/* Key light — front+right, warm to push the chrome highlights */}
          <directionalLight
            position={[1.4, 1.6, 1.8]}
            intensity={1.6}
            color="#ffe6c0"
          />
          {/* Fill — back-left, cool */}
          <directionalLight
            position={[-1.2, 0.8, 0.6]}
            intensity={0.5}
            color="#9bb3d0"
          />
          {/* Flame self-glow */}
          <pointLight
            position={[0, 0.09, 0.15]}
            intensity={0.9}
            distance={0.45}
            color="#ffb070"
          />
          {/* Studio HDRI so chrome has real-looking reflections rather
              than a flat shaded look. `studio` is small + warm. */}
          <Environment preset="studio" />
          <group
            rotation={[0.18, -0.42, 0]}
            position={[0, -0.04, 0]}
            scale={1.05}
          >
            <ZippoLighter flameVisible />
          </group>
        </Suspense>
      </Canvas>
    </div>
  );
}
