import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { CanvasTexture, PointLight, RepeatWrapping } from "three";

/**
 * Upper landing — narrow corridor between Apt 3B (south, behind player on
 * spawn) and Apt 4B (north, where the prompt is). A single bare bulb hangs
 * from the ceiling and flickers. Carpet runner down the middle.
 *
 * The stairs themselves are implied — the player has "climbed" between
 * scenes via the fade transition. They spawn on the upper landing.
 */
export function Stairs() {
  const bulbRef = useRef<PointLight>(null);
  const phaseRef = useRef(0);
  const wallTex = useMemo(() => makeStairsWallTexture(), []);
  const carpetTex = useMemo(() => makeCarpetTexture(), []);

  useFrame((_, dt) => {
    phaseRef.current += dt;
    if (!bulbRef.current) return;
    // Erratic bulb flicker — short dim moments + occasional dropouts
    const noise =
      Math.sin(phaseRef.current * 7) * 0.08 +
      Math.sin(phaseRef.current * 23) * 0.05;
    const dropout = Math.sin(phaseRef.current * 1.7) > 0.96 ? 0.3 : 1;
    bulbRef.current.intensity = (0.6 + noise) * dropout;
  });

  return (
    <group>
      {/* Floor — dirty hallway with carpet runner */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3, 10]} />
        <meshStandardMaterial color="#2a1f17" roughness={0.95} />
      </mesh>
      {/* Carpet runner */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
        <planeGeometry args={[1.4, 9.6]} />
        <meshStandardMaterial map={carpetTex} color="#3a1a14" roughness={1} />
      </mesh>

      {/* Walls — narrower corridor */}
      <mesh receiveShadow position={[0, 1.4, -5]}>
        <planeGeometry args={[3, 2.8]} />
        <meshStandardMaterial map={wallTex} color="#3a3530" roughness={0.95} />
      </mesh>
      <mesh receiveShadow position={[0, 1.4, 5]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[3, 2.8]} />
        <meshStandardMaterial map={wallTex} color="#3a3530" roughness={0.95} />
      </mesh>
      <mesh receiveShadow position={[1.5, 1.4, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[10, 2.8]} />
        <meshStandardMaterial map={wallTex} color="#3a3530" roughness={0.95} />
      </mesh>
      <mesh receiveShadow position={[-1.5, 1.4, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[10, 2.8]} />
        <meshStandardMaterial map={wallTex} color="#3a3530" roughness={0.95} />
      </mesh>

      {/* Ceiling */}
      <mesh receiveShadow position={[0, 2.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3, 10]} />
        <meshStandardMaterial color="#1a1a18" roughness={1} />
      </mesh>

      {/* Bare bulb hanging from ceiling — flickers */}
      <group position={[0, 2.6, 0]}>
        <mesh>
          <cylinderGeometry args={[0.005, 0.005, 0.4, 6]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>
        <mesh position={[0, -0.22, 0]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial
            color="#a09080"
            emissive="#ffd97a"
            emissiveIntensity={0.5}
          />
        </mesh>
        <pointLight
          ref={bulbRef}
          position={[0, -0.22, 0]}
          intensity={0.6}
          distance={6}
          decay={1.6}
          color="#ffd9a0"
          castShadow={false}
        />
      </group>

      {/* Door to Apt 4B at the north end (where the trigger lives) */}
      <Door4B position={[0, 1.05, -4.93]} />

      {/* Player's apartment door at the south end (closed, no trigger back) */}
      <Door3B position={[0, 1.05, 4.93]} />

      {/* Apartment number plates — large and centered above each door */}
      {/* 4B (north end, the goal) */}
      <mesh position={[0, 2.25, -4.92]}>
        <planeGeometry args={[0.42, 0.42]} />
        <meshStandardMaterial
          map={makeApartmentNumberTexture("4B")}
          transparent
          emissive="#a0763a"
          emissiveIntensity={0.4}
        />
      </mesh>
      {/* Sconce lighting the 4B sign */}
      <pointLight
        position={[0, 2.45, -4.4]}
        intensity={0.7}
        distance={1.8}
        color="#ffd9a0"
        castShadow={false}
      />

      {/* 3B (south end, the player's own apartment) */}
      <mesh position={[0, 2.25, 4.92]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.42, 0.42]} />
        <meshStandardMaterial
          map={makeApartmentNumberTexture("3B")}
          transparent
          emissive="#a0763a"
          emissiveIntensity={0.4}
        />
      </mesh>
      {/* Sconce lighting the 3B sign */}
      <pointLight
        position={[0, 2.45, 4.4]}
        intensity={0.5}
        distance={1.8}
        color="#ffd9a0"
        castShadow={false}
      />
      {/* "LOCKED" sticker below the 3B sign — door doesn't open from this side */}
      <mesh position={[0, 1.55, 4.91]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.32, 0.12]} />
        <meshStandardMaterial map={makeLockedSignTexture()} transparent />
      </mesh>

      {/* Banister suggesting stairs going down (south-east, behind spawn) */}
      <group position={[1.2, 0.6, 4.2]}>
        {/* Top rail */}
        <mesh castShadow>
          <boxGeometry args={[0.06, 0.06, 1.4]} />
          <meshStandardMaterial color="#2a1a08" roughness={0.7} />
        </mesh>
        {/* Vertical balusters */}
        {[-0.6, -0.3, 0, 0.3, 0.6].map((z) => (
          <mesh key={z} position={[0, -0.3, z]} castShadow>
            <boxGeometry args={[0.04, 0.6, 0.04]} />
            <meshStandardMaterial color="#1a0f08" />
          </mesh>
        ))}
        {/* Newel post */}
        <mesh position={[0, -0.2, -0.7]} castShadow>
          <boxGeometry args={[0.1, 0.85, 0.1]} />
          <meshStandardMaterial color="#1a0f08" />
        </mesh>
      </group>

      {/* Faint baseline ambient so corridor isn't pitch black with bulb off */}
      <ambientLight intensity={0.08} color="#3a3530" />
    </group>
  );
}

function Door4B({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.95, 2.1, 0.06]} />
        <meshStandardMaterial color="#3a1a08" roughness={0.85} />
      </mesh>
      {/* Door panels */}
      <mesh position={[0, 0.4, 0.035]}>
        <boxGeometry args={[0.7, 0.7, 0.005]} />
        <meshStandardMaterial color="#2a1208" roughness={0.85} />
      </mesh>
      <mesh position={[0, -0.4, 0.035]}>
        <boxGeometry args={[0.7, 0.7, 0.005]} />
        <meshStandardMaterial color="#2a1208" roughness={0.85} />
      </mesh>
      {/* Doorknob (brass) */}
      <mesh position={[0.35, 0, 0.045]}>
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshStandardMaterial color="#a0763a" metalness={0.7} roughness={0.4} />
      </mesh>
      {/* Doorframe */}
      <mesh position={[0, 1.1, -0.005]}>
        <boxGeometry args={[1.05, 0.08, 0.05]} />
        <meshStandardMaterial color="#1a0f08" />
      </mesh>
    </group>
  );
}

function Door3B({ position }: { position: [number, number, number] }) {
  // Same look, opposite orientation
  return (
    <group position={position} rotation={[0, Math.PI, 0]}>
      <Door4B position={[0, 0, 0]} />
    </group>
  );
}

/* ============================================================ */
/* Procedural textures                                          */
/* ============================================================ */

function makeStairsWallTexture(): CanvasTexture {
  const SIZE = 512;
  const c = document.createElement("canvas");
  c.width = SIZE;
  c.height = SIZE;
  const ctx = c.getContext("2d")!;

  // Base — sickly tan-brown corridor wall
  ctx.fillStyle = "#3a3530";
  ctx.fillRect(0, 0, SIZE, SIZE);
  // Vertical wallpaper stripes
  ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
  for (let x = 0; x < SIZE; x += 28) ctx.fillRect(x, 0, 1, SIZE);
  // Water stains near top
  for (let i = 0; i < 4; i++) {
    const cx = Math.random() * SIZE;
    const cy = Math.random() * SIZE * 0.4;
    const r = 50 + Math.random() * 100;
    const g = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r);
    g.addColorStop(0, "rgba(50, 28, 10, 0.5)");
    g.addColorStop(1, "rgba(80, 50, 20, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  // Dirt streaks
  ctx.strokeStyle = "rgba(0, 0, 0, 0.18)";
  for (let i = 0; i < 25; i++) {
    ctx.lineWidth = 0.5 + Math.random() * 2;
    const x = Math.random() * SIZE;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + (Math.random() - 0.5) * 25, 80 + Math.random() * 200);
    ctx.stroke();
  }
  // Scuffs near floor
  ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
  for (let i = 0; i < 50; i++) {
    ctx.fillRect(
      Math.random() * SIZE,
      SIZE * 0.85 + Math.random() * SIZE * 0.15,
      4 + Math.random() * 12,
      2,
    );
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(2, 1);
  return t;
}

function makeCarpetTexture(): CanvasTexture {
  const SIZE = 256;
  const c = document.createElement("canvas");
  c.width = SIZE;
  c.height = SIZE;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#3a1a14";
  ctx.fillRect(0, 0, SIZE, SIZE);
  // Grain noise
  for (let i = 0; i < 4000; i++) {
    ctx.fillStyle = `rgba(0, 0, 0, ${Math.random() * 0.18})`;
    ctx.fillRect(Math.random() * SIZE, Math.random() * SIZE, 1, 1);
  }
  // Border pattern
  ctx.strokeStyle = "rgba(160, 118, 58, 0.25)";
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, SIZE - 16, SIZE - 16);
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(1, 6);
  return t;
}

function makeLockedSignTexture(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext("2d")!;
  // Aged red sticker
  ctx.fillStyle = "#5a1818";
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = "#1a0606";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 92);
  // Text
  ctx.fillStyle = "#d8d2c2";
  ctx.font = "bold 36px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("LOCKED", 128, 50);
  return new CanvasTexture(c);
}

function makeApartmentNumberTexture(label: string): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  // Brass plate background
  ctx.fillStyle = "#a0763a";
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "#5a3818";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 124, 124);
  // Number
  ctx.fillStyle = "#1a0f08";
  ctx.font = "bold 80px serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 64, 70);
  return new CanvasTexture(c);
}
