import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { CanvasTexture, Group, Mesh } from "three";
import { usePuzzleStore, type TapeId } from "../state/puzzleStore";
import { TAPES } from "../world/tapes";

/**
 * A small 3D cassette tape sitting in the world. Disappears once
 * collected (puzzleStore.collectedTapes contains its id). Subtle
 * idle bob + glint to draw the eye in the dark.
 */
export function TapeItem({
  id,
  position,
  rotation,
}: {
  id: TapeId;
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const groupRef = useRef<Group>(null);
  const glintRef = useRef<Mesh>(null);
  const phaseRef = useRef(Math.random() * Math.PI * 2);
  const collected = usePuzzleStore((s) => s.collectedTapes.has(id));
  const requiredPuzzleSolved = usePuzzleStore((s) => {
    const req = TAPES[id]?.requiredPuzzle;
    return req ? s.solvedPuzzles.has(req) : true;
  });
  const requiredTapeCollected = usePuzzleStore((s) => {
    const req = TAPES[id]?.requiredTape;
    return req ? s.collectedTapes.has(req) : true;
  });
  const labelTex = useMemo(() => makeTapeLabelTexture(id), [id]);

  useFrame((_, dt) => {
    phaseRef.current += dt;
    if (!groupRef.current) return;
    const bob = Math.sin(phaseRef.current * 1.6) * 0.005;
    // 0.5s subtle scale pulse every 3s
    const cycle = phaseRef.current % 3;
    const twinkle = cycle < 0.5
      ? 1 + Math.sin((cycle / 0.5) * Math.PI) * 0.14
      : 1;
    groupRef.current.position.y = position[1] + bob;
    groupRef.current.scale.setScalar(twinkle);
    // Sharp white glint on edge — visible only for ~120ms each cycle
    if (glintRef.current) {
      const glintWindow = cycle > 1.4 && cycle < 1.55;
      glintRef.current.visible = glintWindow;
      if (glintWindow) {
        const t = (cycle - 1.4) / 0.15;
        const s = Math.sin(t * Math.PI);
        glintRef.current.scale.setScalar(0.7 + s * 0.6);
      }
    }
  });

  if (collected || !requiredPuzzleSolved || !requiredTapeCollected) return null;

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      {/* Cassette shell — dark plastic */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.1, 0.018, 0.065]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.6} />
      </mesh>
      {/* Top label — paper sticker with handwritten id */}
      <mesh position={[0, 0.0095, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.085, 0.05]} />
        <meshStandardMaterial map={labelTex} roughness={0.85} />
      </mesh>
      {/* Two reel windows — small darker rectangles */}
      <mesh position={[-0.022, 0.0096, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.011, 16]} />
        <meshStandardMaterial color="#0a0606" />
      </mesh>
      <mesh position={[0.022, 0.0096, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.011, 16]} />
        <meshStandardMaterial color="#0a0606" />
      </mesh>
      {/* Reel hubs */}
      <mesh position={[-0.022, 0.011, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.003, 0.005, 12]} />
        <meshBasicMaterial color="#a0763a" />
      </mesh>
      <mesh position={[0.022, 0.011, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.003, 0.005, 12]} />
        <meshBasicMaterial color="#a0763a" />
      </mesh>
      {/* Tape window — thin slit at the front */}
      <mesh position={[0, 0, 0.033]}>
        <boxGeometry args={[0.05, 0.006, 0.001]} />
        <meshStandardMaterial color="#3a2a1a" />
      </mesh>
      {/* Sharp white glint at the corner — flashes briefly each twinkle */}
      <mesh ref={glintRef} position={[0.05, 0.012, 0.035]}>
        <sphereGeometry args={[0.012, 8, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

function makeTapeLabelTexture(id: string): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  // Aged paper background
  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, "#d8d2c2");
  grad.addColorStop(1, "#a09684");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);
  // Dirt
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = `rgba(60, 40, 20, ${Math.random() * 0.2})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 128, 2, 2);
  }
  // Title
  ctx.fillStyle = "#1a0f08";
  ctx.font = "italic bold 28px serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(id.toUpperCase().replace("-", " "), 128, 50);
  // Underline
  ctx.fillStyle = "#5a2818";
  ctx.fillRect(50, 80, 156, 2);
  // Faux Margaret signature
  ctx.font = "italic 16px serif";
  ctx.fillStyle = "#5a2818";
  ctx.fillText("— M", 128, 100);
  return new CanvasTexture(c);
}
