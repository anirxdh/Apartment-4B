import { useEffect, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { LighterModel } from "../canvas/LighterModel";

/**
 * 3D Zippo cursor — renders the same LighterModel used in-game inside a
 * tiny transparent <Canvas> that follows the mouse. The hotspot is
 * positioned at the flame tip so the lighter "points at" what you're
 * about to click.
 *
 * Uses direct DOM manipulation (style.transform) on every mousemove so
 * there's no React re-render lag.
 */
export function LighterCursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const el = ref.current;
      if (!el) return;
      // Offset so the FLAME TIP sits roughly at the mouse position.
      // Cursor div is 80x110; flame is at ~12px from the top.
      el.style.transform = `translate(${e.clientX - 40}px, ${e.clientY - 12}px)`;
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div
      ref={ref}
      className="lighter-cursor"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: 80,
        height: 110,
        pointerEvents: "none",
        zIndex: 9999,
        willChange: "transform",
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 0.6], fov: 35 }}
        gl={{ alpha: true, antialias: true }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.6} />
        <pointLight position={[1, 1.5, 2]} intensity={2} color="#ffd9a0" />
        <pointLight position={[-1, -1, 1]} intensity={0.6} color="#7088a0" />
        {/* Scale up the lighter and offset down so the flame is near the
            top of the cursor frame */}
        <group scale={5} position={[0, -0.04, 0]} rotation={[0, 0.25, 0]}>
          <LighterModel flameVisible={true} />
        </group>
      </Canvas>
    </div>
  );
}
