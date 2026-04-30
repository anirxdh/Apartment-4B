import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { CanvasTexture, Group, Mesh, MeshBasicMaterial } from "three";

/**
 * The visible 3D lighter held in the player's hand — a chunky brass
 * Zippo-style body with a hinged lid, exposed wick, and a teardrop flame
 * that breathes and flickers.
 *
 * All original geometry. The flame is a procedural canvas texture mapped
 * onto two billboarded planes for a soft volumetric look.
 */
export function LighterModel({
  flameVisible,
  showHand = true,
}: {
  flameVisible: boolean;
  showHand?: boolean;
}) {
  const flameGroup = useRef<Group>(null);
  const flameInner = useRef<Mesh>(null);
  const flameOuter = useRef<Mesh>(null);
  const phaseRef = useRef(0);

  const flameTex = useMemo(() => makeFlameTexture(), []);

  useFrame((_, dt) => {
    phaseRef.current += dt;
    if (!flameGroup.current) return;

    flameGroup.current.visible = flameVisible;
    if (!flameVisible) return;

    // Breathe — sin + faster jitter
    const breathe =
      1 + Math.sin(phaseRef.current * 9) * 0.12 +
      Math.sin(phaseRef.current * 19) * 0.06;
    const horiz =
      1 + Math.sin(phaseRef.current * 14) * 0.05 +
      Math.sin(phaseRef.current * 27) * 0.03;

    if (flameInner.current) {
      flameInner.current.scale.set(horiz * 0.7, breathe * 0.9, 1);
    }
    if (flameOuter.current) {
      flameOuter.current.scale.set(horiz * 1.3, breathe * 1.4, 1);
      // Slow rotation so the two billboards don't read as flat
      flameOuter.current.rotation.z = Math.sin(phaseRef.current * 2) * 0.1;
    }
  });

  return (
    <group>
      {/* Lighter body — main brass cuboid */}
      <BodyShell />

      {/* Hinged lid — flipped open */}
      <Lid />

      {/* Inner chimney + wick */}
      <Chimney />

      {/* Flame */}
      <group ref={flameGroup} position={[0, 0.075, 0]}>
        {/* Outer soft glow */}
        <mesh ref={flameOuter}>
          <planeGeometry args={[0.06, 0.1]} />
          <meshBasicMaterial
            map={flameTex}
            transparent
            depthWrite={false}
            color="#ff7a1a"
            opacity={0.85}
          />
        </mesh>
        {/* Inner bright core, rotated 90° so the two billboards cross */}
        <mesh ref={flameInner} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.04, 0.07]} />
          <meshBasicMaterial
            map={flameTex}
            transparent
            depthWrite={false}
            color="#ffd97a"
            opacity={0.95}
          />
        </mesh>
        {/* Hot point at the base */}
        <mesh position={[0, -0.025, 0]}>
          <sphereGeometry args={[0.012, 8, 8]} />
          <meshBasicMaterial color="#ffe4a8" />
        </mesh>
      </group>

      {/* The player's "hand" — just a dark suggestion, no fingers */}
      {showHand && <Hand />}
    </group>
  );
}

function BodyShell() {
  const mat = (
    <meshStandardMaterial
      color="#a0763a"
      metalness={0.85}
      roughness={0.35}
    />
  );
  return (
    <group position={[0, -0.04, 0]}>
      {/* Main body */}
      <mesh castShadow>
        <boxGeometry args={[0.055, 0.085, 0.022]} />
        {mat}
      </mesh>
      {/* Front engraving line — a slight inset rectangle */}
      <mesh position={[0, 0, 0.0115]}>
        <boxGeometry args={[0.045, 0.07, 0.001]} />
        <meshStandardMaterial
          color="#7a5828"
          metalness={0.85}
          roughness={0.45}
        />
      </mesh>
      {/* Hinge bump on top-back */}
      <mesh position={[0, 0.045, -0.011]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.005, 0.005, 0.024, 8]} />
        <meshStandardMaterial color="#7a5828" metalness={0.9} roughness={0.3} />
      </mesh>
      {/* Bottom seam */}
      <mesh position={[0, -0.043, 0]}>
        <boxGeometry args={[0.057, 0.003, 0.024]} />
        <meshStandardMaterial color="#5a3818" metalness={0.85} roughness={0.5} />
      </mesh>
    </group>
  );
}

function Lid() {
  // Flipped open — sits at the back, tilted up
  return (
    <group position={[0, 0.025, -0.011]} rotation={[-Math.PI / 2.6, 0, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.055, 0.045, 0.022]} />
        <meshStandardMaterial
          color="#a0763a"
          metalness={0.85}
          roughness={0.35}
        />
      </mesh>
      {/* Lid front engraving */}
      <mesh position={[0, 0, 0.0115]}>
        <boxGeometry args={[0.045, 0.035, 0.001]} />
        <meshStandardMaterial
          color="#7a5828"
          metalness={0.85}
          roughness={0.45}
        />
      </mesh>
    </group>
  );
}

function Chimney() {
  return (
    <group position={[0, 0.018, 0]}>
      {/* Chimney walls — small open box at the top */}
      <mesh>
        <boxGeometry args={[0.04, 0.018, 0.018]} />
        <meshStandardMaterial color="#2a1a08" roughness={0.9} />
      </mesh>
      {/* Wick — a tiny black cylinder peeking out the top */}
      <mesh position={[0, 0.013, 0]}>
        <cylinderGeometry args={[0.002, 0.002, 0.012, 6]} />
        <meshBasicMaterial color="#1a0f08" />
      </mesh>
      {/* Wind guard mesh — perforated grill suggested by 3 thin bars */}
      {[-0.006, 0, 0.006].map((x) => (
        <mesh key={x} position={[x, 0.005, 0]}>
          <boxGeometry args={[0.001, 0.018, 0.018]} />
          <meshStandardMaterial color="#5a3818" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function Hand() {
  // Just a dark, vague mass below the lighter — implies a fist holding it
  // without going into uncanny finger territory
  return (
    <group position={[0, -0.13, -0.02]}>
      <mesh castShadow>
        <boxGeometry args={[0.13, 0.16, 0.1]} />
        <meshStandardMaterial color="#1a1208" roughness={0.95} />
      </mesh>
      {/* A subtle wrist/sleeve hint extending back */}
      <mesh position={[0, -0.07, -0.05]} castShadow>
        <boxGeometry args={[0.11, 0.06, 0.16]} />
        <meshStandardMaterial color="#0a0a08" roughness={0.95} />
      </mesh>
    </group>
  );
}

/* ============================================================ */
/* Procedural flame texture                                     */
/* ============================================================ */

function makeFlameTexture(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 64, 128);

  // Build a teardrop flame shape with a vertical gradient
  const grad = ctx.createLinearGradient(0, 128, 0, 0);
  grad.addColorStop(0, "rgba(255,228,168,1)");   // base — hot white-yellow
  grad.addColorStop(0.35, "rgba(255,180,40,0.95)");
  grad.addColorStop(0.7, "rgba(255,90,10,0.5)");
  grad.addColorStop(1, "rgba(120,30,0,0)");      // tip — fades to nothing

  // Draw a teardrop path
  ctx.beginPath();
  ctx.moveTo(32, 128);
  ctx.bezierCurveTo(0, 110, 4, 60, 32, 0);
  ctx.bezierCurveTo(60, 60, 64, 110, 32, 128);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  return new CanvasTexture(c);
}
