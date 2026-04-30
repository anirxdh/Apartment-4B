import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Mesh, RepeatWrapping, CanvasTexture, MeshStandardMaterial } from "three";
import { WallLogo } from "../WallLogo";

/**
 * Apartment 4A — the player's own apartment.
 * (Internal scene id is still `apt3b` to avoid a wide refactor; user-facing
 *  text and the door sign now read "4A".)
 *
 * Cold-open wake scene + final loop scene. Built from primitives only —
 * no external assets — and arranged to read as a lived-in studio at 2:47 AM.
 *
 * Layout (top-down, player wakes facing -Z toward the couch):
 *
 *           [WINDOW + RAINY MOONLIGHT]                       (north wall)
 *                       |
 *      [BOOKSHELF]    [WALL ART]    [PICTURE FRAMES]
 *                                                  [DOORFRAME → STAIRS]
 *      [KITCHEN COUNTER + STOVE]
 *                                  [COUCH]
 *      [DINING TABLE]                              [END TABLE + LAMP]
 *                  [COFFEE TABLE + LIGHTER + BOOKS]
 *                  [AREA RUG]
 *                                  [TV ON STAND]
 *                                                                (south)
 */
export function Apt3B({ dim = false }: { dim?: boolean } = {}) {
  // `dim` mode is used by the landing-page canvas: ambient + fill lights
  // drop low so the lighter cone is the dominant reveal — but not so low
  // that the room reads as a black void before the cone sweeps in.
  const ambientI = dim ? 0.18 : 0.18;
  const moonI = dim ? 0.3 : 0.35;
  const lampI = dim ? 0 : 0.4;
  return (
    <group>
      {/* Floor — wood plank texture */}
      <FloorBoards />

      {/* Walls + ceiling */}
      <Walls />

      {/* Lighting fill */}
      <ambientLight intensity={ambientI} color="#3a4250" />
      {/* Cold moonlight pouring through the window */}
      <directionalLight
        position={[5.5, 4, 0]}
        intensity={moonI}
        color="#7088a0"
        castShadow={false}
      />
      {/* Subtle warm bounce from the lamp area */}
      <pointLight
        position={[3.2, 1.0, -3.2]}
        intensity={lampI}
        distance={3}
        color="#a0763a"
        castShadow={false}
      />

      {/* Furniture */}
      <Couch position={[0, 0.4, -2]} />
      <CoffeeTable position={[0, 0.35, -0.6]} />
      <AreaRug position={[0, 0.001, -0.9]} />
      <EndTable position={[3.2, 0.4, -3]} />
      <TableLamp position={[3.2, 0.85, -3]} />
      <TVStand position={[0, 0.3, 3.2]} />
      {/* Zed sponsor logo on the south wall behind the TV. */}
      <WallLogo
        src="/Zed.png"
        position={[0, 1.85, 4.99]}
        rotation={[0, Math.PI, 0]}
        size={[0.7, 0.35]}
        mirrorTextureX
      />
      <Bookshelf position={[-4.5, 1.1, -3]} />
      <Houseplant position={[4.4, 0.5, 2.5]} />
      <DiningTable position={[-3, 0.4, 1.2]} />
      <KitchenCounter position={[-4.6, 0.45, -1]} />
      <PictureFrameWall position={[-2, 1.8, -4.93]} />
      <WallClock position={[3.2, 2.2, -4.93]} />

      {/* Larger framed painting — the centerpiece of the back wall */}
      <FramedPainting position={[1, 1.7, -4.93]} />

      {/* Cracked plaster patch above the couch (high on north wall) */}
      <CrackedPlaster position={[-0.5, 2.1, -4.92]} />

      {/* Cracked plaster on the east wall too */}
      <CrackedPlaster
        position={[4.92, 1.6, -2]}
        rotation={[0, -Math.PI / 2, 0]}
      />

      {/* Torn poster on the west wall near the door */}
      <TornPoster
        position={[-4.92, 1.4, 1.5]}
        rotation={[0, Math.PI / 2, 0]}
      />

      {/* Window with rainy moonlight bleed */}
      <RainyWindow position={[4.93, 1.6, 0]} />

      {/* Front door — clean 4-panel door swung open into the room.
          No separate doorframe casing (the wall opening serves as the frame). */}
      <ProperDoor hingeWorld={[-5, 1.05, 2.65]} />
      {/* Dark void visible through the doorway */}
      <PassageGlimpse position={[-5.2, 1.05, 3.2]} />
    </group>
  );
}

/* ============================================================ */
/* Floor + walls                                                */
/* ============================================================ */

function FloorBoards() {
  const tex = useMemo(() => makePlankTexture(), []);
  return (
    <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <planeGeometry args={[10, 10]} />
      <meshStandardMaterial map={tex} roughness={0.92} color="#5c4732" />
    </mesh>
  );
}

function Walls() {
  const wallMat = useMemo(
    () =>
      new MeshStandardMaterial({
        color: "#3b4438",
        roughness: 0.95,
        map: makeWallpaperTexture(),
      }),
    [],
  );

  return (
    <group>
      {/* North wall (behind the player when waking) */}
      <mesh receiveShadow position={[0, 1.4, -5]} material={wallMat}>
        <planeGeometry args={[10, 2.8]} />
      </mesh>
      {/* South */}
      <mesh
        receiveShadow
        position={[0, 1.4, 5]}
        rotation={[0, Math.PI, 0]}
        material={wallMat}
      >
        <planeGeometry args={[10, 2.8]} />
      </mesh>
      {/* East — has the window cutout suggested by darker surround */}
      <mesh
        receiveShadow
        position={[5, 1.4, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        material={wallMat}
      >
        <planeGeometry args={[10, 2.8]} />
      </mesh>
      {/* West wall — split into 3 segments to leave a real doorway opening
          at z ∈ [2.6, 3.8] (the door is at z=3.2, ~1.0m wide) */}
      {/* Wall segment north of doorway (z = -5 to z = 2.6) */}
      <mesh
        receiveShadow
        position={[-5, 1.4, -1.2]}
        rotation={[0, Math.PI / 2, 0]}
        material={wallMat}
      >
        <planeGeometry args={[7.6, 2.8]} />
      </mesh>
      {/* Wall segment south of doorway (z = 3.8 to z = 5) */}
      <mesh
        receiveShadow
        position={[-5, 1.4, 4.4]}
        rotation={[0, Math.PI / 2, 0]}
        material={wallMat}
      >
        <planeGeometry args={[1.2, 2.8]} />
      </mesh>
      {/* Wall segment above doorway (header) */}
      <mesh
        receiveShadow
        position={[-5, 2.5, 3.2]}
        rotation={[0, Math.PI / 2, 0]}
        material={wallMat}
      >
        <planeGeometry args={[1.2, 0.6]} />
      </mesh>
      {/* Ceiling — slightly darker */}
      <mesh receiveShadow position={[0, 2.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#1a1a18" roughness={1} />
      </mesh>
      {/* Baseboards — strips of darker wood at the base of each wall */}
      <Baseboard position={[0, 0.06, -4.95]} rotation={[0, 0, 0]} length={10} />
      <Baseboard position={[0, 0.06, 4.95]} rotation={[0, Math.PI, 0]} length={10} />
      <Baseboard position={[4.95, 0.06, 0]} rotation={[0, -Math.PI / 2, 0]} length={10} />
      <Baseboard position={[-4.95, 0.06, 0]} rotation={[0, Math.PI / 2, 0]} length={10} />
    </group>
  );
}

function Baseboard({
  position,
  rotation,
  length,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  length: number;
}) {
  return (
    <mesh position={position} rotation={rotation} receiveShadow>
      <boxGeometry args={[length, 0.12, 0.02]} />
      <meshStandardMaterial color="#241910" roughness={0.85} />
    </mesh>
  );
}

/* ============================================================ */
/* Couch + coffee table + rug                                   */
/* ============================================================ */

function Couch({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Base */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.5, 0.95]} />
        <meshStandardMaterial color="#7c5a3f" roughness={0.85} />
      </mesh>
      {/* Backrest */}
      <mesh castShadow receiveShadow position={[0, 0.55, -0.38]}>
        <boxGeometry args={[2.2, 0.7, 0.2]} />
        <meshStandardMaterial color="#7c5a3f" roughness={0.85} />
      </mesh>
      {/* Armrests */}
      <mesh castShadow receiveShadow position={[-1.05, 0.3, 0]}>
        <boxGeometry args={[0.2, 0.7, 0.95]} />
        <meshStandardMaterial color="#6b4d36" roughness={0.85} />
      </mesh>
      <mesh castShadow receiveShadow position={[1.05, 0.3, 0]}>
        <boxGeometry args={[0.2, 0.7, 0.95]} />
        <meshStandardMaterial color="#6b4d36" roughness={0.85} />
      </mesh>
      {/* Throw pillows */}
      <mesh castShadow position={[-0.7, 0.32, 0.05]}>
        <boxGeometry args={[0.4, 0.18, 0.4]} />
        <meshStandardMaterial color="#3b2a1d" roughness={0.95} />
      </mesh>
      <mesh castShadow position={[0.6, 0.34, -0.1]} rotation={[0, 0.4, 0]}>
        <boxGeometry args={[0.45, 0.16, 0.45]} />
        <meshStandardMaterial color="#5a3826" roughness={0.95} />
      </mesh>
      {/* A blanket draped over one arm */}
      <mesh castShadow position={[-0.95, 0.65, 0.3]} rotation={[0.2, 0.1, 0.1]}>
        <boxGeometry args={[0.5, 0.05, 0.6]} />
        <meshStandardMaterial color="#2a1f15" roughness={0.95} />
      </mesh>
    </group>
  );
}

function CoffeeTable({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Tabletop */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.0, 0.05, 0.6]} />
        <meshStandardMaterial color="#2a1a10" roughness={0.6} />
      </mesh>
      {/* Legs */}
      {[
        [-0.45, -0.18, -0.25],
        [0.45, -0.18, -0.25],
        [-0.45, -0.18, 0.25],
        [0.45, -0.18, 0.25],
      ].map((p, i) => (
        <mesh key={i} castShadow position={p as [number, number, number]}>
          <boxGeometry args={[0.05, 0.35, 0.05]} />
          <meshStandardMaterial color="#1a0f08" />
        </mesh>
      ))}
      {/* Brass lighter — the player's lighter sitting on the table */}
      <mesh castShadow position={[0.18, 0.06, 0]}>
        <boxGeometry args={[0.06, 0.08, 0.04]} />
        <meshStandardMaterial color="#a0763a" metalness={0.7} roughness={0.4} />
      </mesh>
      {/* A book stack */}
      <mesh castShadow position={[-0.25, 0.06, 0.08]}>
        <boxGeometry args={[0.28, 0.05, 0.2]} />
        <meshStandardMaterial color="#5a2a20" roughness={0.85} />
      </mesh>
      <mesh castShadow position={[-0.25, 0.115, 0.08]}>
        <boxGeometry args={[0.26, 0.04, 0.18]} />
        <meshStandardMaterial color="#3a4438" roughness={0.85} />
      </mesh>
      {/* Empty whiskey glass */}
      <mesh castShadow position={[-0.25, 0.085, -0.15]}>
        <cylinderGeometry args={[0.04, 0.04, 0.08, 12]} />
        <meshStandardMaterial
          color="#d8d2c2"
          metalness={0.1}
          roughness={0.05}
          transparent
          opacity={0.45}
        />
      </mesh>
    </group>
  );
}

function AreaRug({ position }: { position: [number, number, number] }) {
  return (
    <mesh
      receiveShadow
      rotation={[-Math.PI / 2, 0, 0]}
      position={position}
    >
      <planeGeometry args={[2.6, 1.8]} />
      <meshStandardMaterial color="#3a1a14" roughness={1} />
    </mesh>
  );
}

/* ============================================================ */
/* End table + lamp                                             */
/* ============================================================ */

function EndTable({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.55, 0.65, 0.55]} />
        <meshStandardMaterial color="#2a1a10" roughness={0.7} />
      </mesh>
    </group>
  );
}

function TableLamp({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Lamp base */}
      <mesh castShadow position={[0, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.09, 0.05, 12]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
      {/* Lamp post */}
      <mesh castShadow position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.32, 8]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
      {/* Lampshade — emissive to suggest a faint warm glow even though power is "out" */}
      <mesh castShadow position={[0, 0.42, 0]}>
        <coneGeometry args={[0.18, 0.3, 16, 1, true]} />
        <meshStandardMaterial
          color="#5a3826"
          roughness={0.9}
          emissive="#3a1a08"
          emissiveIntensity={0.4}
          side={2}
        />
      </mesh>
    </group>
  );
}

/* ============================================================ */
/* TV + stand                                                   */
/* ============================================================ */

function TVStand({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Stand */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.45, 0.4]} />
        <meshStandardMaterial color="#1a1208" roughness={0.7} />
      </mesh>
      {/* TV body */}
      <mesh castShadow position={[0, 0.55, 0]}>
        <boxGeometry args={[1.2, 0.7, 0.08]} />
        <meshStandardMaterial color="#0a0a0a" />
      </mesh>
      {/* TV screen — a dark grey rectangle that catches lighter reflection */}
      <mesh position={[0, 0.55, 0.045]}>
        <planeGeometry args={[1.1, 0.62]} />
        <meshStandardMaterial
          color="#181818"
          metalness={0.2}
          roughness={0.15}
        />
      </mesh>
    </group>
  );
}

/* ============================================================ */
/* Bookshelf with rows of books                                 */
/* ============================================================ */

function Bookshelf({ position }: { position: [number, number, number] }) {
  const bookColors = ["#5a2a20", "#3a4438", "#7c5a3f", "#2a1a10", "#5a3826", "#3a1a08"];
  return (
    <group position={position}>
      {/* Shelf body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.4, 2.0, 1.2]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.85} />
      </mesh>
      {/* 4 horizontal shelves visible on the front */}
      {[-0.8, -0.3, 0.2, 0.7].map((y, shelfIdx) => (
        <group key={shelfIdx} position={[0.21, y, 0]}>
          {Array.from({ length: 7 }).map((_, i) => {
            const x = -0.5 + i * 0.16;
            const h = 0.32 + (((i * 7 + shelfIdx) % 3) * 0.04);
            return (
              <mesh key={i} castShadow position={[0, h / 2, x]}>
                <boxGeometry args={[0.18, h, 0.12]} />
                <meshStandardMaterial
                  color={bookColors[(i + shelfIdx) % bookColors.length]}
                  roughness={0.95}
                />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
}

/* ============================================================ */
/* Houseplant                                                   */
/* ============================================================ */

function Houseplant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Pot */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.18, 0.35, 16]} />
        <meshStandardMaterial color="#3a1a08" roughness={0.9} />
      </mesh>
      {/* Foliage — a few stacked spheres */}
      <mesh castShadow position={[0, 0.45, 0]}>
        <sphereGeometry args={[0.32, 12, 12]} />
        <meshStandardMaterial color="#1a3010" roughness={0.95} />
      </mesh>
      <mesh castShadow position={[0.15, 0.65, 0.1]}>
        <sphereGeometry args={[0.25, 12, 12]} />
        <meshStandardMaterial color="#1a3010" roughness={0.95} />
      </mesh>
      <mesh castShadow position={[-0.12, 0.7, -0.08]}>
        <sphereGeometry args={[0.22, 12, 12]} />
        <meshStandardMaterial color="#1a3010" roughness={0.95} />
      </mesh>
    </group>
  );
}

/* ============================================================ */
/* Dining table                                                 */
/* ============================================================ */

function DiningTable({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Tabletop */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.4, 0.06, 0.9]} />
        <meshStandardMaterial color="#2a1a10" roughness={0.7} />
      </mesh>
      {/* Legs */}
      {[
        [-0.6, -0.22, -0.4],
        [0.6, -0.22, -0.4],
        [-0.6, -0.22, 0.4],
        [0.6, -0.22, 0.4],
      ].map((p, i) => (
        <mesh key={i} castShadow position={p as [number, number, number]}>
          <boxGeometry args={[0.08, 0.42, 0.08]} />
          <meshStandardMaterial color="#1a0f08" />
        </mesh>
      ))}
      {/* A single chair pulled out */}
      <DiningChair position={[0, -0.4, 0.7]} />
    </group>
  );
}

function DiningChair({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Seat */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.4, 0.05, 0.4]} />
        <meshStandardMaterial color="#2a1a10" />
      </mesh>
      {/* Back */}
      <mesh castShadow position={[0, 0.32, -0.18]}>
        <boxGeometry args={[0.4, 0.6, 0.05]} />
        <meshStandardMaterial color="#2a1a10" />
      </mesh>
      {/* Legs */}
      {[
        [-0.18, -0.2, -0.18],
        [0.18, -0.2, -0.18],
        [-0.18, -0.2, 0.18],
        [0.18, -0.2, 0.18],
      ].map((p, i) => (
        <mesh key={i} castShadow position={p as [number, number, number]}>
          <boxGeometry args={[0.05, 0.4, 0.05]} />
          <meshStandardMaterial color="#1a0f08" />
        </mesh>
      ))}
    </group>
  );
}

/* ============================================================ */
/* Kitchen counter (suggesting a kitchenette in the corner)     */
/* ============================================================ */

function KitchenCounter({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Counter base */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.6, 0.9, 2]} />
        <meshStandardMaterial color="#1a1a18" roughness={0.85} />
      </mesh>
      {/* Counter top */}
      <mesh castShadow receiveShadow position={[0, 0.47, 0]}>
        <boxGeometry args={[0.6, 0.04, 2]} />
        <meshStandardMaterial color="#3b3438" roughness={0.4} metalness={0.2} />
      </mesh>
      {/* Sink (suggested by a dark inset square) */}
      <mesh position={[0, 0.49, -0.4]}>
        <boxGeometry args={[0.4, 0.02, 0.5]} />
        <meshStandardMaterial color="#0a0a0a" />
      </mesh>
      {/* Faucet */}
      <mesh castShadow position={[0.05, 0.62, -0.4]}>
        <cylinderGeometry args={[0.015, 0.015, 0.25, 8]} />
        <meshStandardMaterial color="#a0a0a0" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* A few cupboard handles suggested */}
      {[-0.6, -0.1, 0.4].map((z) => (
        <mesh key={z} position={[0.31, 0.0, z]}>
          <boxGeometry args={[0.02, 0.04, 0.12]} />
          <meshStandardMaterial color="#a0763a" metalness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

/* ============================================================ */
/* Picture frames + wall clock                                  */
/* ============================================================ */

function PictureFrameWall({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {[-1.3, -0.4, 0.5].map((x, i) => (
        <group key={i} position={[x, 0, 0.01]}>
          {/* Frame */}
          <mesh castShadow>
            <boxGeometry args={[0.45, 0.55, 0.03]} />
            <meshStandardMaterial color="#1a0f08" />
          </mesh>
          {/* Glass / image */}
          <mesh position={[0, 0, 0.018]}>
            <planeGeometry args={[0.38, 0.48]} />
            <meshStandardMaterial
              color={i === 1 ? "#3a2a1a" : "#1a1a18"}
              roughness={0.4}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function WallClock({ position }: { position: [number, number, number] }) {
  // Clock face on the back wall, facing +Z (toward the player).
  // Hands pivot from clock center via parent group rotation.
  // 2:00 AM → hour hand at 2 (60° clockwise from 12), minute hand at 12.
  const HOUR_ROT = -Math.PI / 3; // -60°: 2 o'clock position
  const MINUTE_ROT = 0; // 12 o'clock
  const HOUR_LEN = 0.13;
  const MINUTE_LEN = 0.2;

  return (
    <group position={position}>
      {/* Clock body — flat disk facing +Z */}
      <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.27, 0.27, 0.04, 32]} />
        <meshStandardMaterial color="#d8d2c2" roughness={0.4} />
      </mesh>
      {/* Outer ring trim */}
      <mesh position={[0, 0, 0.025]}>
        <ringGeometry args={[0.24, 0.27, 32]} />
        <meshBasicMaterial color="#1a1a1a" />
      </mesh>
      {/* Tick marks — 12 hours */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i / 12) * Math.PI * 2; // 12 = top, going clockwise
        const x = Math.sin(angle) * 0.22;
        const y = Math.cos(angle) * 0.22;
        const isMain = i % 3 === 0; // 12, 3, 6, 9 are bigger
        return (
          <mesh key={i} position={[x, y, 0.03]} rotation={[0, 0, -angle]}>
            <boxGeometry args={[isMain ? 0.018 : 0.01, isMain ? 0.04 : 0.025, 0.005]} />
            <meshBasicMaterial color="#1a1a1a" />
          </mesh>
        );
      })}
      {/* Hour hand — pivots from center via group rotation */}
      <group rotation={[0, 0, HOUR_ROT]}>
        <mesh position={[0, HOUR_LEN / 2, 0.034]}>
          <boxGeometry args={[0.018, HOUR_LEN, 0.005]} />
          <meshBasicMaterial color="#0a0a0a" />
        </mesh>
      </group>
      {/* Minute hand — longer + thinner */}
      <group rotation={[0, 0, MINUTE_ROT]}>
        <mesh position={[0, MINUTE_LEN / 2, 0.038]}>
          <boxGeometry args={[0.012, MINUTE_LEN, 0.005]} />
          <meshBasicMaterial color="#0a0a0a" />
        </mesh>
      </group>
      {/* Center pin */}
      <mesh position={[0, 0, 0.042]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.008, 16]} />
        <meshStandardMaterial color="#5a3818" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  );
}

/* ============================================================ */
/* Window with rainy moonlight                                  */
/* ============================================================ */

function RainyWindow({ position }: { position: [number, number, number] }) {
  const cityTex = useMemo(() => makeCityNightTexture(), []);
  const rainTex = useMemo(() => makeRainGlassTexture(), []);
  const dropsRef = useRef<Mesh>(null);

  // Animate the rain streaks downward.
  // In Three.js, texture.offset.y is the UV sampling origin — INCREASING it
  // shifts the visible content downward across the geometry, which reads as
  // rain falling. Decreasing it (the previous bug) made the rain travel up.
  useFrame((_, dt) => {
    rainTex.offset.y += dt * 0.55;
  });

  const W = 2.4; // window opening width
  const H = 1.8; // window opening height
  const INSET = 0.12; // how deep the window sits into the wall

  return (
    <group position={position} rotation={[0, -Math.PI / 2, 0]}>
      {/* ---- DEPTH: sill, header, jambs (form the inset opening) ---- */}
      {/* Bottom sill (deepest, sticks into the room slightly) */}
      <mesh position={[0, -H / 2 - 0.04, 0.05]} castShadow receiveShadow>
        <boxGeometry args={[W + 0.3, 0.08, INSET + 0.18]} />
        <meshStandardMaterial color="#2a1a10" roughness={0.85} />
      </mesh>
      {/* Top header */}
      <mesh position={[0, H / 2 + 0.04, -INSET / 2]} castShadow>
        <boxGeometry args={[W + 0.2, 0.08, INSET]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.9} />
      </mesh>
      {/* Left + right jambs */}
      <mesh position={[-W / 2 - 0.04, 0, -INSET / 2]} castShadow>
        <boxGeometry args={[0.08, H + 0.08, INSET]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.9} />
      </mesh>
      <mesh position={[W / 2 + 0.04, 0, -INSET / 2]} castShadow>
        <boxGeometry args={[0.08, H + 0.08, INSET]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.9} />
      </mesh>

      {/* ---- VIEW THROUGH GLASS: city night skybox plane behind glass ---- */}
      <mesh position={[0, 0, -INSET]}>
        <planeGeometry args={[W - 0.05, H - 0.05]} />
        <meshStandardMaterial
          map={cityTex}
          emissive="#5a7090"
          emissiveIntensity={0.5}
          roughness={0.95}
        />
      </mesh>

      {/* ---- GLASS PANE: rainy streaks layer (transparent, in front of city) ---- */}
      <mesh ref={dropsRef} position={[0, 0, -0.01]}>
        <planeGeometry args={[W - 0.05, H - 0.05]} />
        <meshStandardMaterial
          map={rainTex}
          transparent
          opacity={0.55}
          roughness={0.15}
          metalness={0.1}
          emissive="#243648"
          emissiveIntensity={0.15}
          depthWrite={false}
        />
      </mesh>

      {/* ---- MULLIONS: outer wood frame + central horizontal/vertical dividers ---- */}
      {/* Outer frame — top */}
      <mesh position={[0, H / 2 - 0.04, 0.005]} castShadow>
        <boxGeometry args={[W, 0.08, 0.04]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.85} />
      </mesh>
      {/* Outer frame — bottom */}
      <mesh position={[0, -H / 2 + 0.04, 0.005]} castShadow>
        <boxGeometry args={[W, 0.08, 0.04]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.85} />
      </mesh>
      {/* Outer frame — left */}
      <mesh position={[-W / 2 + 0.04, 0, 0.005]} castShadow>
        <boxGeometry args={[0.08, H, 0.04]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.85} />
      </mesh>
      {/* Outer frame — right */}
      <mesh position={[W / 2 - 0.04, 0, 0.005]} castShadow>
        <boxGeometry args={[0.08, H, 0.04]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.85} />
      </mesh>
      {/* Central vertical mullion */}
      <mesh position={[0, 0, 0.005]} castShadow>
        <boxGeometry args={[0.05, H - 0.04, 0.04]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.85} />
      </mesh>
      {/* Central horizontal mullion */}
      <mesh position={[0, 0, 0.005]} castShadow>
        <boxGeometry args={[W - 0.04, 0.05, 0.04]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.85} />
      </mesh>

      {/* Curtain rod above the window */}
      <mesh position={[0, H / 2 + 0.18, 0.06]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, W + 0.5, 8]} />
        <meshStandardMaterial color="#1a0f08" metalness={0.3} roughness={0.6} />
      </mesh>
      {/* Heavy curtains pulled to the sides */}
      <mesh position={[-W / 2 - 0.15, 0.05, 0.08]} castShadow>
        <boxGeometry args={[0.12, H + 0.3, 0.05]} />
        <meshStandardMaterial color="#2a1810" roughness={0.95} />
      </mesh>
      <mesh position={[W / 2 + 0.15, 0.05, 0.08]} castShadow>
        <boxGeometry args={[0.12, H + 0.3, 0.05]} />
        <meshStandardMaterial color="#2a1810" roughness={0.95} />
      </mesh>
    </group>
  );
}

/* ============================================================ */
/* Door + frame                                                 */
/* ============================================================ */

/**
 * The open front door — pivots from its south edge (hinge) and swings
 * 75° inward into the room. The hinge is at hingePos; the door extends
 * +Z from there along its width (1.0m).
 */
function OpenedDoor({ hingePos }: { hingePos: [number, number, number] }) {
  // Swing INWARD into the apartment (positive Y rotation = CCW from above),
  // ~100° so the door is tucked back along the south jamb wall and clearly
  // out of the way. No inner-panel detail — keeps the silhouette clean so
  // the doorway reads as obviously open from across the room.
  const HINGE_Y_ROT = Math.PI * 0.55;
  return (
    <group position={hingePos} rotation={[0, HINGE_Y_ROT, 0]}>
      {/* Door slab — extends from hinge along +Z (becomes -X after rotation) */}
      <mesh castShadow receiveShadow position={[0, 0, 0.5]}>
        <boxGeometry args={[0.045, 2.1, 1.0]} />
        <meshStandardMaterial color="#2d1f17" roughness={0.9} />
      </mesh>
      {/* Single doorknob on the swinging edge */}
      <mesh position={[0.04, 0, 0.92]}>
        <sphereGeometry args={[0.045, 12, 12]} />
        <meshStandardMaterial color="#a0763a" metalness={0.75} roughness={0.35} />
      </mesh>
    </group>
  );
}

/** Thick doorframe casing — head + 2 jambs + brass threshold strip. */
function ThickDoorframe({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, Math.PI / 2, 0]}>
      {/* Header (top trim with stepped molding) */}
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[0.12, 0.14, 1.32]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.99, 0]} castShadow>
        <boxGeometry args={[0.14, 0.04, 1.36]} />
        <meshStandardMaterial color="#0a0604" roughness={0.85} />
      </mesh>
      {/* South jamb */}
      <mesh position={[0, 0, 0.6]} castShadow>
        <boxGeometry args={[0.12, 2.2, 0.12]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.85} />
      </mesh>
      {/* North jamb */}
      <mesh position={[0, 0, -0.6]} castShadow>
        <boxGeometry args={[0.12, 2.2, 0.12]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.85} />
      </mesh>
      {/* Brass threshold on the floor */}
      <mesh position={[0.02, -1.06, 0]}>
        <boxGeometry args={[0.18, 0.025, 1.25]} />
        <meshStandardMaterial color="#a0763a" metalness={0.5} roughness={0.55} />
      </mesh>
    </group>
  );
}

/**
 * Proper 4-panel wooden door, hinged on south side of doorway,
 * swung 90° open into the room. Visible doorknob + raised panel detail.
 */
function ProperDoor({ hingeWorld }: { hingeWorld: [number, number, number] }) {
  return (
    <group position={hingeWorld} rotation={[0, Math.PI / 2, 0]}>
      {/* Hinge offset: slab pivots from its hinge edge, extends +Z by width */}
      <group position={[0, 0, 0.55]}>
        {/* Main slab */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.045, 2.05, 1.1]} />
          <meshStandardMaterial color="#3a2418" roughness={0.85} />
        </mesh>
        {/* 4 raised rectangular panels (2x2 classic door layout) — front face */}
        {[
          [0.024, 0.5, -0.28],
          [0.024, 0.5, 0.28],
          [0.024, -0.5, -0.28],
          [0.024, -0.5, 0.28],
        ].map((p, i) => (
          <mesh key={`f-${i}`} position={p as [number, number, number]}>
            <boxGeometry args={[0.005, 0.7, 0.4]} />
            <meshStandardMaterial color="#2a1810" roughness={0.85} />
          </mesh>
        ))}
        {/* Same panels on back face */}
        {[
          [-0.024, 0.5, -0.28],
          [-0.024, 0.5, 0.28],
          [-0.024, -0.5, -0.28],
          [-0.024, -0.5, 0.28],
        ].map((p, i) => (
          <mesh key={`b-${i}`} position={p as [number, number, number]}>
            <boxGeometry args={[0.005, 0.7, 0.4]} />
            <meshStandardMaterial color="#2a1810" roughness={0.85} />
          </mesh>
        ))}
        {/* Brass doorknob on swinging edge — both faces */}
        <mesh position={[0.04, 0, 0.45]}>
          <sphereGeometry args={[0.045, 14, 14]} />
          <meshStandardMaterial color="#a0763a" metalness={0.75} roughness={0.35} />
        </mesh>
        <mesh position={[-0.04, 0, 0.45]}>
          <sphereGeometry args={[0.045, 14, 14]} />
          <meshStandardMaterial color="#a0763a" metalness={0.75} roughness={0.35} />
        </mesh>
        {/* Knob backing plates */}
        <mesh position={[0.027, 0, 0.45]} rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.005, 16]} />
          <meshStandardMaterial color="#5a3818" metalness={0.6} roughness={0.5} />
        </mesh>
        <mesh position={[-0.027, 0, 0.45]} rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.005, 16]} />
          <meshStandardMaterial color="#5a3818" metalness={0.6} roughness={0.5} />
        </mesh>
        {/* Visible hinge barrels on the hinge edge (3 hinges) */}
        {[-0.7, 0, 0.7].map((y) => (
          <mesh key={y} position={[0, y, -0.52]}>
            <cylinderGeometry args={[0.015, 0.015, 0.06, 8]} />
            <meshStandardMaterial color="#2a2a28" metalness={0.6} roughness={0.5} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * A short dark recessed alcove visible through the open doorway.
 * Suggests the hallway/landing continues beyond. A faint warm light at
 * the far end implies the flickering bulb on the upper landing.
 */
/**
 * The hallway visible through the open doorway. A LONG, narrow corridor
 * stretching ~5m past the wall, with two side walls + floor + ceiling
 * but NO back wall (so it reads as continuing into darkness, not as
 * a small box). A flickering warm bulb at the far end sells the depth.
 */
function PassageGlimpse({ position }: { position: [number, number, number] }) {
  const HALL_LEN = 5;
  const HALL_WIDTH = 1.5;
  const HALL_HEIGHT = 2.2;
  const cx = -HALL_LEN / 2; // center of hallway in local X (extends -X)

  return (
    <group position={position}>
      {/* Floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[cx, -HALL_HEIGHT / 2, 0]}>
        <planeGeometry args={[HALL_LEN, HALL_WIDTH]} />
        <meshStandardMaterial color="#1a1208" roughness={0.95} />
      </mesh>
      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[cx, HALL_HEIGHT / 2, 0]}>
        <planeGeometry args={[HALL_LEN, HALL_WIDTH]} />
        <meshStandardMaterial color="#080606" />
      </mesh>
      {/* North side wall (right when looking down hall) */}
      <mesh position={[cx, 0, HALL_WIDTH / 2]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[HALL_LEN, HALL_HEIGHT]} />
        <meshStandardMaterial color="#1a1814" roughness={0.95} />
      </mesh>
      {/* South side wall */}
      <mesh position={[cx, 0, -HALL_WIDTH / 2]}>
        <planeGeometry args={[HALL_LEN, HALL_HEIGHT]} />
        <meshStandardMaterial color="#1a1814" roughness={0.95} />
      </mesh>
      {/* Faint warm bulb glow ~3m down the hall (no light at the very end) */}
      <pointLight
        position={[-3, 0.3, 0]}
        intensity={0.6}
        distance={4}
        decay={1.4}
        color="#a0763a"
        castShadow={false}
      />
      {/* Tiny visible bulb sphere */}
      <mesh position={[-3, 0.95, 0]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial
          color="#a09080"
          emissive="#ffd97a"
          emissiveIntensity={0.7}
        />
      </mesh>
    </group>
  );
}

/* ============================================================ */
/* Procedural textures (no external assets)                     */
/* ============================================================ */

function makePlankTexture(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  // Base
  ctx.fillStyle = "#3a2a1a";
  ctx.fillRect(0, 0, 512, 512);
  // Planks
  const plankH = 64;
  for (let y = 0; y < 512; y += plankH) {
    const shade = 28 + Math.floor(Math.random() * 20);
    ctx.fillStyle = `rgb(${shade + 12}, ${shade + 4}, ${shade - 4})`;
    ctx.fillRect(0, y, 512, plankH - 2);
    // Grain
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    for (let i = 0; i < 8; i++) {
      const gy = y + Math.floor(Math.random() * plankH);
      ctx.fillRect(0, gy, 512, 1);
    }
    // Plank gap
    ctx.fillStyle = "#0a0604";
    ctx.fillRect(0, y + plankH - 2, 512, 2);
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(3, 3);
  return t;
}

function makeWallpaperTexture(): CanvasTexture {
  const SIZE = 1024;
  const c = document.createElement("canvas");
  c.width = SIZE;
  c.height = SIZE;
  const ctx = c.getContext("2d")!;

  // Layer 1 — base wallpaper colour, slightly varied to feel non-uniform
  const base = ctx.createLinearGradient(0, 0, 0, SIZE);
  base.addColorStop(0, "#3d4a3e");
  base.addColorStop(0.4, "#384538");
  base.addColorStop(1, "#2e3a30");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, SIZE, SIZE);

  // Layer 2 — subtle vertical wallpaper stripes
  ctx.fillStyle = "rgba(0, 0, 0, 0.06)";
  for (let x = 0; x < SIZE; x += 32) {
    ctx.fillRect(x, 0, 2, SIZE);
  }
  ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
  for (let x = 16; x < SIZE; x += 32) {
    ctx.fillRect(x, 0, 1, SIZE);
  }

  // Layer 3 — faded damask / floral pattern (sepia tone, looks 70s)
  ctx.fillStyle = "rgba(140, 100, 50, 0.08)";
  const cell = 80;
  for (let y = cell / 2; y < SIZE; y += cell) {
    for (let x = cell / 2; x < SIZE; x += cell) {
      // Stylised flower shape — 4 petals
      const r = 18;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const px = x + Math.cos(a) * r * (i % 2 === 0 ? 1 : 0.5);
        const py = y + Math.sin(a) * r * (i % 2 === 0 ? 1 : 0.5);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      // Center dot
      ctx.fillStyle = "rgba(80, 50, 20, 0.18)";
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(140, 100, 50, 0.08)";
    }
  }

  // Layer 4 — water stains (large irregular brown blobs near top)
  for (let i = 0; i < 6; i++) {
    const cx = Math.random() * SIZE;
    const cy = Math.random() * SIZE * 0.5;
    const radius = 60 + Math.random() * 140;
    const grad = ctx.createRadialGradient(cx, cy, radius * 0.3, cx, cy, radius);
    grad.addColorStop(0, "rgba(60, 30, 10, 0.45)");
    grad.addColorStop(0.5, "rgba(80, 50, 20, 0.25)");
    grad.addColorStop(1, "rgba(100, 70, 30, 0)");
    ctx.fillStyle = grad;
    // Irregular blob
    ctx.beginPath();
    const segs = 16;
    for (let s = 0; s < segs; s++) {
      const a = (s / segs) * Math.PI * 2;
      const r = radius * (0.7 + Math.random() * 0.6);
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  // Layer 5 — peeling-paint patches (irregular lighter-coloured holes
  // showing the plaster underneath)
  for (let i = 0; i < 12; i++) {
    const cx = Math.random() * SIZE;
    const cy = Math.random() * SIZE;
    const radius = 20 + Math.random() * 80;
    ctx.fillStyle = "rgba(200, 180, 150, 0.3)";
    ctx.beginPath();
    const segs = 12;
    for (let s = 0; s < segs; s++) {
      const a = (s / segs) * Math.PI * 2;
      const r = radius * (0.5 + Math.random() * 0.7);
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    // Edge shadow around the peel
    ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Layer 6 — dirt / grime streaks running down from top
  ctx.strokeStyle = "rgba(0, 0, 0, 0.18)";
  for (let i = 0; i < 30; i++) {
    const x = Math.random() * SIZE;
    const len = 80 + Math.random() * 250;
    ctx.lineWidth = 1 + Math.random() * 3;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + (Math.random() - 0.5) * 30, len);
    ctx.stroke();
  }

  // Layer 7 — fine scratches and noise
  ctx.fillStyle = "rgba(0, 0, 0, 0.15)";
  for (let i = 0; i < 2000; i++) {
    ctx.fillRect(
      Math.random() * SIZE,
      Math.random() * SIZE,
      1,
      Math.random() < 0.5 ? 1 : 2,
    );
  }

  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(2, 1.2);
  return t;
}

/* ============================================================ */
/* Wall props — paintings, cracks, torn poster                   */
/* ============================================================ */

function makePaintingTexture(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext("2d")!;

  // Dim atmospheric "landscape" — distant horizon under stormy sky
  const sky = ctx.createLinearGradient(0, 0, 0, 250);
  sky.addColorStop(0, "#3a2818");
  sky.addColorStop(0.7, "#7a5a3a");
  sky.addColorStop(1, "#5a3818");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 256, 250);

  // Distant ground / hills
  ctx.fillStyle = "#2a1a0a";
  ctx.fillRect(0, 250, 256, 134);
  ctx.fillStyle = "#1a0f06";
  ctx.beginPath();
  ctx.moveTo(0, 280);
  ctx.bezierCurveTo(64, 260, 128, 290, 256, 270);
  ctx.lineTo(256, 384);
  ctx.lineTo(0, 384);
  ctx.closePath();
  ctx.fill();

  // A lone silhouetted house with one lit window
  ctx.fillStyle = "#0a0604";
  ctx.fillRect(110, 230, 36, 50);
  ctx.beginPath();
  ctx.moveTo(108, 230);
  ctx.lineTo(128, 215);
  ctx.lineTo(148, 230);
  ctx.closePath();
  ctx.fill();
  // Lit window — single warm dot
  ctx.fillStyle = "#a0763a";
  ctx.fillRect(122, 250, 6, 8);

  // Aged varnish — yellow-brown overlay
  ctx.fillStyle = "rgba(80, 50, 20, 0.18)";
  ctx.fillRect(0, 0, 256, 384);

  // Craquelure — fine cracks across the painting
  ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
  ctx.lineWidth = 0.6;
  for (let i = 0; i < 30; i++) {
    ctx.beginPath();
    const x = Math.random() * 256;
    const y = Math.random() * 384;
    ctx.moveTo(x, y);
    for (let j = 0; j < 4; j++) {
      ctx.lineTo(x + (Math.random() - 0.5) * 40, y + (Math.random() - 0.5) * 40);
    }
    ctx.stroke();
  }

  return new CanvasTexture(c);
}

function makeCrackTexture(): CanvasTexture {
  const SIZE = 256;
  const c = document.createElement("canvas");
  c.width = SIZE;
  c.height = SIZE;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, SIZE, SIZE);

  // Branching crack pattern from a central point near the top
  ctx.strokeStyle = "rgba(0, 0, 0, 0.85)";
  ctx.lineCap = "round";

  function branch(x: number, y: number, angle: number, length: number, depth: number) {
    if (depth <= 0 || length < 4) return;
    const ex = x + Math.cos(angle) * length;
    const ey = y + Math.sin(angle) * length;
    ctx.lineWidth = Math.max(0.4, depth * 0.6);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    if (Math.random() < 0.6) {
      branch(ex, ey, angle + (Math.random() - 0.5) * 1.0, length * 0.7, depth - 1);
    }
    if (Math.random() < 0.4) {
      branch(ex, ey, angle - (Math.random() - 0.5) * 1.0, length * 0.6, depth - 1);
    }
  }

  // Origin point + 4 main cracks fanning out
  const ox = 128;
  const oy = 60;
  branch(ox, oy, Math.PI * 0.5, 60, 5);
  branch(ox, oy, Math.PI * 0.7, 50, 4);
  branch(ox, oy, Math.PI * 0.3, 50, 4);
  branch(ox, oy, Math.PI * 1.0, 30, 3);

  return new CanvasTexture(c);
}

function makeTornPosterTexture(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 256, 384);

  // Off-white aged paper
  const paper = ctx.createLinearGradient(0, 0, 0, 384);
  paper.addColorStop(0, "#d8d2c2");
  paper.addColorStop(1, "#a09684");
  ctx.fillStyle = paper;

  // Torn jagged outline path
  ctx.beginPath();
  const points: [number, number][] = [];
  let x = 12,
    y = 12;
  while (x < 244) {
    points.push([x, y]);
    x += 16 + Math.random() * 12;
    y = 8 + Math.random() * 16;
  }
  while (y < 372) {
    points.push([x, y]);
    x = 240 + (Math.random() - 0.5) * 16;
    y += 16 + Math.random() * 16;
  }
  while (x > 16) {
    points.push([x, y]);
    x -= 16 + Math.random() * 12;
    y = 372 + (Math.random() - 0.5) * 12;
  }
  while (y > 16) {
    points.push([x, y]);
    x = 12 + (Math.random() - 0.5) * 16;
    y -= 16 + Math.random() * 16;
  }
  points.forEach(([px, py], i) =>
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py),
  );
  ctx.closePath();
  ctx.fill();

  // Bold faux-text headline — just colored bars suggesting letters
  ctx.fillStyle = "#1a0f08";
  ctx.fillRect(40, 60, 180, 28);
  ctx.fillStyle = "#5a2818";
  ctx.fillRect(40, 100, 140, 18);
  // Body text — thin lines
  ctx.fillStyle = "rgba(26, 15, 8, 0.6)";
  for (let yy = 150; yy < 320; yy += 16) {
    ctx.fillRect(40, yy, 160 + Math.random() * 30, 3);
  }

  // Coffee stain
  const stainGrad = ctx.createRadialGradient(180, 220, 8, 180, 220, 70);
  stainGrad.addColorStop(0, "rgba(80, 40, 20, 0.4)");
  stainGrad.addColorStop(1, "rgba(80, 40, 20, 0)");
  ctx.fillStyle = stainGrad;
  ctx.beginPath();
  ctx.arc(180, 220, 70, 0, Math.PI * 2);
  ctx.fill();

  return new CanvasTexture(c);
}

function FramedPainting({ position }: { position: [number, number, number] }) {
  const tex = useMemo(() => makePaintingTexture(), []);
  return (
    <group position={position}>
      {/* Outer ornate frame */}
      <mesh castShadow>
        <boxGeometry args={[0.85, 1.15, 0.05]} />
        <meshStandardMaterial color="#3a1a08" roughness={0.7} metalness={0.1} />
      </mesh>
      {/* Inner gold inlay */}
      <mesh position={[0, 0, 0.027]}>
        <boxGeometry args={[0.78, 1.08, 0.005]} />
        <meshStandardMaterial color="#a0763a" metalness={0.5} roughness={0.45} />
      </mesh>
      {/* Painting canvas */}
      <mesh position={[0, 0, 0.031]}>
        <planeGeometry args={[0.7, 1.0]} />
        <meshStandardMaterial map={tex} roughness={0.7} />
      </mesh>
    </group>
  );
}

function CrackedPlaster({ position, rotation }: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const tex = useMemo(() => makeCrackTexture(), []);
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[1.4, 1.4]} />
      <meshStandardMaterial
        map={tex}
        transparent
        depthWrite={false}
        opacity={0.85}
      />
    </mesh>
  );
}

function TornPoster({ position, rotation }: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  const tex = useMemo(() => makeTornPosterTexture(), []);
  return (
    <mesh position={position} rotation={rotation} castShadow>
      <planeGeometry args={[0.55, 0.82]} />
      <meshStandardMaterial map={tex} transparent />
    </mesh>
  );
}

/* ---- City skyline visible THROUGH the glass (static, behind rain) ---- */
function makeCityNightTexture(): CanvasTexture {
  const W = 512;
  const H = 384;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;

  // Sky gradient — dark stormy night with a hint of moon glow at top
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#1a2535");
  sky.addColorStop(0.5, "#15202e");
  sky.addColorStop(0.85, "#0a1018");
  sky.addColorStop(1, "#050810");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Diffuse moon glow
  const moonGrad = ctx.createRadialGradient(W * 0.78, H * 0.22, 0, W * 0.78, H * 0.22, 140);
  moonGrad.addColorStop(0, "rgba(180, 200, 220, 0.35)");
  moonGrad.addColorStop(0.4, "rgba(140, 170, 210, 0.12)");
  moonGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = moonGrad;
  ctx.fillRect(0, 0, W, H);

  // Distant building silhouettes — varying heights, all dark
  ctx.fillStyle = "#080c14";
  let x = 0;
  while (x < W) {
    const bw = 30 + Math.random() * 70;
    const bh = 60 + Math.random() * 180;
    ctx.fillRect(x, H - bh, bw, bh);
    // Lit windows — sparse, warm sodium-amber, suggesting other tenants
    for (let wy = H - bh + 12; wy < H - 10; wy += 14) {
      for (let wx = x + 6; wx < x + bw - 6; wx += 10) {
        if (Math.random() < 0.18) {
          // Random warm window colour
          const palette = [
            "rgba(160, 118, 58, 0.85)",
            "rgba(200, 150, 70, 0.7)",
            "rgba(120, 90, 50, 0.6)",
            "rgba(60, 70, 90, 0.5)",
          ];
          ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)];
          ctx.fillRect(wx, wy, 4, 6);
          ctx.fillStyle = "#080c14";
        }
      }
    }
    x += bw + 1;
  }

  // Streetlight halos near the bottom
  for (let i = 0; i < 5; i++) {
    const lx = Math.random() * W;
    const ly = H - 20 - Math.random() * 30;
    const halo = ctx.createRadialGradient(lx, ly, 0, lx, ly, 30);
    halo.addColorStop(0, "rgba(220, 170, 90, 0.65)");
    halo.addColorStop(1, "rgba(220, 170, 90, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(lx - 30, ly - 30, 60, 60);
  }

  // Distant haze / atmosphere
  ctx.fillStyle = "rgba(40, 50, 70, 0.18)";
  ctx.fillRect(0, H - 60, W, 60);

  return new CanvasTexture(c);
}

/* ---- Rain streaks ON the glass (transparent overlay, animates downward) ---- */
function makeRainGlassTexture(): CanvasTexture {
  const W = 256;
  const H = 512;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;

  // Static droplets stuck to glass
  ctx.fillStyle = "rgba(216, 220, 230, 0.22)";
  for (let i = 0; i < 60; i++) {
    const dx = Math.random() * W;
    const dy = Math.random() * H;
    ctx.beginPath();
    ctx.arc(dx, dy, 1.2 + Math.random() * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Streaks — vertical motion blurred lines
  ctx.strokeStyle = "rgba(216, 220, 230, 0.32)";
  ctx.lineCap = "round";
  for (let i = 0; i < 120; i++) {
    ctx.lineWidth = 0.5 + Math.random() * 1.5;
    const x = Math.random() * W;
    const y = Math.random() * H;
    const len = 8 + Math.random() * 30;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 2, y + len);
    ctx.stroke();
  }

  // Heavier streaks — more visible
  ctx.strokeStyle = "rgba(216, 220, 230, 0.5)";
  for (let i = 0; i < 25; i++) {
    ctx.lineWidth = 1.2 + Math.random() * 1.5;
    const x = Math.random() * W;
    const y = Math.random() * H;
    const len = 24 + Math.random() * 40;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 3, y + len);
    ctx.stroke();
  }

  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}
