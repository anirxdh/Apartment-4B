import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { useMemo, useRef } from "react";
import { CanvasTexture, Group, Mesh } from "three";

/**
 * Detailed chrome Zippo-style lighter modelled on the reference photo.
 *
 * Anatomy:
 *   - polished chrome case + lid with chamfered vertical edges
 *   - lid flipped fully back (~135°) revealing the interior
 *   - knurled steel flint wheel poking out of the top-front
 *   - visible knuckled hinge along the back-top edge
 *   - perforated steel chimney (procedural dot-grid texture)
 *   - braided wick with charred lower section
 *   - 3-layer teardrop flame: halo + outer + bright inner core
 *   - Zed logo engraved in warm gold on the front face
 */
const CHROME_HI = "#f4f4f4";
const CHROME = "#cfcfcf";
const CHROME_MID = "#aaaaaa";
const CHROME_DARK = "#7a7a7a";
const CHROME_DEEP = "#3a3a3a";
const STEEL_DARK = "#181412";
const WICK_COLOR = "#e6d5b0";

const W = 0.06;
const H = 0.085;
const D = 0.022;
const LID_H = 0.045;
const CORNER_R = 0.003;

export function ZippoLighter({
  flameVisible = true,
}: {
  flameVisible?: boolean;
}) {
  return (
    <group>
      <Case />
      <FlintWheel />
      <Hinge />
      <Lid />
      <Chimney />
      <Wick />
      <Flame visible={flameVisible} />
    </group>
  );
}

/* ---------------------------------------------------------------- */
/* Case (body) — polished chrome with engraved Zed logo on the front */
/* ---------------------------------------------------------------- */

function Case() {
  return (
    <group>
      {/* Main chrome body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[W, H, D]} />
        <meshStandardMaterial
          color={CHROME}
          metalness={1.0}
          roughness={0.08}
        />
      </mesh>

      {/* Vertical rounded edges — 4 cylinders at the corners */}
      {(
        [
          [+W / 2, +D / 2],
          [+W / 2, -D / 2],
          [-W / 2, +D / 2],
          [-W / 2, -D / 2],
        ] as const
      ).map(([x, z], i) => (
        <mesh key={i} position={[x, 0, z]} castShadow>
          <cylinderGeometry args={[CORNER_R, CORNER_R, H, 18]} />
          <meshStandardMaterial
            color={CHROME_HI}
            metalness={1.0}
            roughness={0.05}
          />
        </mesh>
      ))}

      {/* Bottom seam — the case-base line every Zippo has */}
      <mesh position={[0, -H / 2 + 0.004, 0]}>
        <boxGeometry args={[W + 0.001, 0.0018, D + 0.001]} />
        <meshStandardMaterial
          color={CHROME_DEEP}
          metalness={0.9}
          roughness={0.45}
        />
      </mesh>

      {/* Top opening — dark hole the chimney sits in */}
      <mesh position={[0, H / 2 - 0.0005, 0]}>
        <boxGeometry args={[W * 0.78, 0.001, D * 0.7]} />
        <meshStandardMaterial color={STEEL_DARK} roughness={0.95} />
      </mesh>

      {/* Engraved Zed logo on the front */}
      <ZedEngraving position={[0, -0.005, D / 2 + 0.0006]} />

      {/* Engraved Zed logo on the back too (matches the reference's
          symmetric engraving treatment) */}
      <ZedEngraving
        position={[0, -0.005, -D / 2 - 0.0006]}
        rotation={[0, Math.PI, 0]}
      />
    </group>
  );
}

/* ---------------------------------------------------------------- */
/* Zed logo engraving — uses /public/Zed.png directly as an alpha    */
/* mask. Bright pixels (the square border, the Z mark, and the "Zed" */
/* text) render as solid black on the chrome; the dark background is */
/* discarded by alphaTest. The full logo design is preserved without */
/* any pixel processing that could fail silently.                    */
/* ---------------------------------------------------------------- */

function ZedEngraving({
  position,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const tex = useTexture("/Zed.png");

  // Aspect ratio of Zed.png is 172:86 ≈ 2:1. Sized at 85% of the body
  // width so the design is clearly readable at the cursor's scale.
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[W * 0.85, W * 0.425]} />
      <meshBasicMaterial
        color="#fafafa"
        alphaMap={tex}
        transparent
        alphaTest={0.35}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

/* ---------------------------------------------------------------- */
/* Flint wheel — knurled steel cylinder peeking out of the top front */
/* ---------------------------------------------------------------- */

function FlintWheel() {
  return (
    <group position={[0, H / 2 - 0.008, D / 2 - 0.003]}>
      {/* Wheel body — dark steel */}
      <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.0058, 0.0058, 0.022, 20]} />
        <meshStandardMaterial color="#5c554c" metalness={0.75} roughness={0.4} />
      </mesh>
      {/* Knurled teeth — 14 thin black strips */}
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2;
        const r = 0.0061;
        return (
          <mesh
            key={i}
            position={[0, Math.sin(a) * r * 0.85, Math.cos(a) * r * 0.85]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <boxGeometry args={[0.022, 0.0008, 0.0014]} />
            <meshStandardMaterial color="#0e0c0a" roughness={0.95} />
          </mesh>
        );
      })}
      {/* Axle caps */}
      {[-0.011, 0.011].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.0061, 0.0061, 0.0015, 14]} />
          <meshStandardMaterial
            color={CHROME_DARK}
            metalness={0.95}
            roughness={0.25}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ---------------------------------------------------------------- */
/* Hinge — horizontal cylinder + 5 knuckles                          */
/* ---------------------------------------------------------------- */

function Hinge() {
  return (
    <group position={[0, H / 2 - 0.001, -D / 2 + 0.0008]}>
      <mesh castShadow rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.0042, 0.0042, W * 0.95, 16]} />
        <meshStandardMaterial
          color={CHROME_MID}
          metalness={1.0}
          roughness={0.18}
        />
      </mesh>
      {[-0.024, -0.012, 0, 0.012, 0.024].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.0048, 0.0048, 0.005, 14]} />
          <meshStandardMaterial
            color={CHROME_DARK}
            metalness={0.95}
            roughness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ---------------------------------------------------------------- */
/* Lid — flipped open ~135° back from vertical                       */
/* ---------------------------------------------------------------- */

function Lid() {
  // -2.35 rad ≈ -135°: lid is flipped fully back, hanging behind the
  // body — matches the reference photo exactly.
  const tilt = -2.35;
  return (
    <group
      position={[0, H / 2, -D / 2 + 0.001]}
      rotation={[tilt, 0, 0]}
    >
      <group position={[0, LID_H / 2, 0]}>
        {/* Lid body */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[W, LID_H, D]} />
          <meshStandardMaterial
            color={CHROME}
            metalness={1.0}
            roughness={0.08}
          />
        </mesh>

        {/* Vertical edge cylinders */}
        {(
          [
            [+W / 2, +D / 2],
            [+W / 2, -D / 2],
            [-W / 2, +D / 2],
            [-W / 2, -D / 2],
          ] as const
        ).map(([x, z], i) => (
          <mesh key={i} position={[x, 0, z]} castShadow>
            <cylinderGeometry args={[CORNER_R, CORNER_R, LID_H, 18]} />
            <meshStandardMaterial
              color={CHROME_HI}
              metalness={1.0}
              roughness={0.05}
            />
          </mesh>
        ))}

        {/* Top edge — slightly darker rounded cap */}
        <mesh position={[0, LID_H / 2 - 0.0005, 0]}>
          <boxGeometry args={[W + 0.001, 0.0014, D + 0.001]} />
          <meshStandardMaterial
            color={CHROME_DARK}
            metalness={1.0}
            roughness={0.18}
          />
        </mesh>

        {/* Inner face — visible from inside the open lid, matte dark
            so the depth reads against the polished outer face */}
        <mesh position={[0, 0, -D / 2 - 0.0005]}>
          <boxGeometry args={[W * 0.85, LID_H * 0.85, 0.0008]} />
          <meshStandardMaterial
            color={CHROME_DEEP}
            metalness={0.65}
            roughness={0.7}
          />
        </mesh>
      </group>
    </group>
  );
}

/* ---------------------------------------------------------------- */
/* Chimney — perforated steel wind guard                             */
/* ---------------------------------------------------------------- */

function Chimney() {
  const tex = useMemo(() => makePerforatedTexture(), []);

  return (
    <group position={[0, H / 2 + 0.011, 0]}>
      {/* Chimney body — taller and visibly above the case */}
      <mesh>
        <boxGeometry args={[W * 0.66, 0.024, D * 0.66]} />
        <meshStandardMaterial
          map={tex}
          color="#cdcdcd"
          metalness={0.85}
          roughness={0.35}
        />
      </mesh>
      {/* Inner darkness so the holes read as openings */}
      <mesh>
        <boxGeometry args={[W * 0.5, 0.026, D * 0.5]} />
        <meshStandardMaterial color={STEEL_DARK} roughness={0.95} />
      </mesh>
      {/* Top cap — a thin steel ring with the wick poking through */}
      <mesh position={[0, 0.012, 0]}>
        <boxGeometry args={[W * 0.66, 0.0018, D * 0.66]} />
        <meshStandardMaterial
          color={CHROME_DARK}
          metalness={0.95}
          roughness={0.25}
        />
      </mesh>
    </group>
  );
}

/* ---------------------------------------------------------------- */
/* Wick + flame                                                      */
/* ---------------------------------------------------------------- */

function Wick() {
  return (
    <group position={[0, H / 2 + 0.026, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.0014, 0.0017, 0.006, 8]} />
        <meshStandardMaterial color="#241510" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.004, 0]}>
        <cylinderGeometry args={[0.0017, 0.0014, 0.003, 8]} />
        <meshStandardMaterial
          color={WICK_COLOR}
          roughness={0.95}
          emissive="#ffb070"
          emissiveIntensity={0.6}
        />
      </mesh>
    </group>
  );
}

function Flame({ visible }: { visible: boolean }) {
  const flameTex = useMemo(() => makeFlameTexture(), []);
  const groupRef = useRef<Group>(null);
  const haloRef = useRef<Mesh>(null);
  const outerRef = useRef<Mesh>(null);
  const innerRef = useRef<Mesh>(null);
  const phaseRef = useRef(0);

  useFrame((_, dt) => {
    phaseRef.current += dt;
    if (!groupRef.current) return;
    groupRef.current.visible = visible;
    if (!visible) return;

    const t = phaseRef.current;
    const breathe = 1 + Math.sin(t * 9) * 0.12 + Math.sin(t * 19) * 0.05;
    const horiz = 1 + Math.sin(t * 14) * 0.05;

    if (haloRef.current) {
      haloRef.current.scale.set(horiz * 1.85, breathe * 1.7, 1);
      haloRef.current.rotation.z = Math.sin(t * 1.4) * 0.04;
    }
    if (outerRef.current) {
      outerRef.current.scale.set(horiz * 1.1, breathe * 1.25, 1);
    }
    if (innerRef.current) {
      innerRef.current.scale.set(horiz * 0.62, breathe * 0.88, 1);
    }
  });

  return (
    <group ref={groupRef} position={[0, H / 2 + 0.046, 0]}>
      <mesh ref={haloRef}>
        <planeGeometry args={[0.05, 0.075]} />
        <meshBasicMaterial
          map={flameTex}
          transparent
          depthWrite={false}
          color="#ff8c30"
          opacity={0.45}
        />
      </mesh>
      <mesh ref={outerRef}>
        <planeGeometry args={[0.030, 0.052]} />
        <meshBasicMaterial
          map={flameTex}
          transparent
          depthWrite={false}
          color="#ff7018"
          opacity={0.95}
        />
      </mesh>
      <mesh ref={innerRef} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.020, 0.042]} />
        <meshBasicMaterial
          map={flameTex}
          transparent
          depthWrite={false}
          color="#fff0c8"
          opacity={1}
        />
      </mesh>
      <mesh position={[0, -0.014, 0]}>
        <sphereGeometry args={[0.005, 12, 12]} />
        <meshBasicMaterial color="#ffe4a8" />
      </mesh>
    </group>
  );
}

/* ---------------------------------------------------------------- */
/* Procedural textures                                               */
/* ---------------------------------------------------------------- */

function makePerforatedTexture(): CanvasTexture {
  const W = 128;
  const H = 192;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;

  // Brushed-steel base
  ctx.fillStyle = "#cdcdcd";
  ctx.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 1) {
    const v = 180 + Math.floor(Math.random() * 50);
    ctx.fillStyle = `rgba(${v}, ${v}, ${v}, 0.6)`;
    ctx.fillRect(x, 0, 1, H);
  }

  // Drill grid of perforations — 4 cols × 7 rows
  const cols = 4;
  const rows = 7;
  const cw = W / (cols + 1);
  const rh = H / (rows + 1);
  for (let r = 1; r <= rows; r++) {
    for (let cc = 1; cc <= cols; cc++) {
      const cx = cc * cw;
      const cy = r * rh;
      // Dark hole interior
      ctx.fillStyle = "#0c0a08";
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
      // Subtle inner-rim shadow
      ctx.strokeStyle = "rgba(0,0,0,0.6)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, 9, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  return new CanvasTexture(c);
}

function makeFlameTexture(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 64, 128);

  const grad = ctx.createLinearGradient(0, 128, 0, 0);
  grad.addColorStop(0, "rgba(255,232,180,1)");
  grad.addColorStop(0.3, "rgba(255,184,60,0.97)");
  grad.addColorStop(0.65, "rgba(255,90,15,0.55)");
  grad.addColorStop(1, "rgba(120,30,0,0)");

  ctx.beginPath();
  ctx.moveTo(32, 128);
  ctx.bezierCurveTo(0, 110, 4, 60, 32, 0);
  ctx.bezierCurveTo(60, 60, 64, 110, 32, 128);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  return new CanvasTexture(c);
}
