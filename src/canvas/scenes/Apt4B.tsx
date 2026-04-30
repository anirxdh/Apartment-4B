import { useMemo, useRef } from "react";
import { CanvasTexture, RepeatWrapping, Group } from "three";
import { useFrame } from "@react-three/fiber";
import { TapeItem } from "../TapeItem";
import { WallLogo } from "../WallLogo";
import { usePuzzleStore } from "../../state/puzzleStore";

/**
 * Apartment 4B — Margaret's apartment kitchen. The first thing the player
 * sees on entering: her body on the floor.
 *
 * Phase 4 will add: Tape 1 on the counter, the slamming/locking front
 * door, the rest of the apartment (5 rooms total).
 */
export function Apt4B() {
  const tileTex = useMemo(() => makeKitchenTileTexture(), []);
  const wallTex = useMemo(() => makeKitchenWallTexture(), []);

  return (
    <group>
      {/* Kitchen tile floor */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial map={tileTex} roughness={0.7} />
      </mesh>
      {/* Bedroom hardwood floor (x=5..9) */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[7, 0.001, 0]}>
        <planeGeometry args={[4, 10]} />
        <meshStandardMaterial color="#3a2418" roughness={0.95} />
      </mesh>

      {/* Walls */}
      <Walls wallTex={wallTex} />

      {/* Kitchen ceiling */}
      <mesh receiveShadow position={[0, 2.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#1a1816" roughness={1} />
      </mesh>
      {/* Bedroom ceiling */}
      <mesh receiveShadow position={[7, 2.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4, 10]} />
        <meshStandardMaterial color="#1a1612" roughness={1} />
      </mesh>

      {/* Faint ambient */}
      <ambientLight intensity={0.12} color="#3a3530" />
      {/* Cold light from a hallway crack — always on, very faint */}
      <pointLight
        position={[0, 2.4, 4]}
        intensity={0.25}
        distance={3}
        color="#7088a0"
        castShadow={false}
      />

      {/* Kitchen island in the center */}
      <KitchenIsland position={[0, 0.45, -1]} />

      {/* Counter along west wall (with sink) */}
      <WallCounter position={[-4.5, 0.45, 0]} length={4} hasSink axis="z" />

      {/* Counter along north wall (long counter top with appliances) */}
      <WallCounter position={[0, 0.45, -4.5]} length={4} axis="x" />

      {/* Refrigerator NE corner */}
      <Refrigerator position={[3.5, 0.85, -4.3]} />

      {/* Stove in the north counter */}
      <Stove position={[-1.5, 0.95, -4.5]} />

      {/* Spice rack on the wall above the north counter */}
      <SpiceRack position={[1.5, 1.7, -4.92]} />

      {/* Medicine cabinet on west wall — passcode puzzle (11labs) */}
      <MedicineCabinet position={[-4.93, 1.4, 1.0]} />
      {/* Color panel by the front door — visual puzzle */}
      <ColorPanel position={[-2.0, 1.4, 4.92]} />

      {/* Wooden chest on the dining table — third puzzle */}
      <WoodenChest position={[7.5, 0.16, -2.4]} />

      {/* Color clue: 5 colored fridge magnets on the front of the icebox.
          Replaces the wall mural — this is the hint Tape 4 references. */}

      {/* Bedroom alcove — accessible through doorway in east partition wall */}
      <Bedroom />

      {/* Tape 1 — visible from the start, on the counter beneath spice rack */}
      <TapeItem id="tape-1" position={[1.5, 1.0, -4.4]} />
      {/* Tape 2 — appears inside medicine cabinet after passcode unlock */}
      <TapeItem id="tape-2" position={[-4.5, 1.4, 1.0]} />
      {/* Tape 3 — sits on the closet floor; visible once doors swing away */}
      <TapeItem id="tape-3" position={[4.4, 0.18, -2.0]} />
      {/* Tapes 4–6 — scattered, no puzzle gating */}
      <TapeItem id="tape-4" position={[0, 1.0, -1]} />
      {/* Tape 5 — sits on the fridge's upper interior shelf, hidden until the
          color-matcher solves and the door swings open. Fridge is at
          [3.5, 0.85, -4.3] with shelves at world-y ≈ 0.90 (upper) and 0.30
          (lower). Placed slightly forward (z=-4.15) so it's reachable
          when the door is open. */}
      <TapeItem id="tape-5" position={[3.5, 0.95, -4.15]} />
      <TapeItem id="tape-6" position={[-0.2, 0.15, -1.0]} rotation={[0, 0.7, 0]} />

      {/* Margaret's body */}
      <MargaretBody position={[-1.2, 0.1, -1.8]} />

      {/* Front-door key — spawns at Margaret's body location once tape-5 is
          collected, vanishes once the player picks it up. */}
      <FrontDoorKey position={[-1.2, 0.18, -1.8]} />

      {/* Small dining table in the corner */}
      <DiningTable position={[2.5, 0.4, 2]} />

      {/* The locked front door behind the player */}
      <FrontDoor position={[0, 1.05, 4.93]} />

      {/* Easter eggs — real-killer references */}
      <PolaroidWall position={[4.92, 1.7, 1.5]} />
      <ChestFreezer position={[-3.0, 0.4, -4.3]} />
      <FromHellLetter position={[2.5, 0.46, 2]} />

      {/* ElevenLabs sponsor logo on the bedroom's far east wall. */}
      <WallLogo
        src="/11labs.png"
        position={[8.99, 1.65, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        size={[0.6, 0.25]}
      />

      {/* Closet / wardrobe — east wall, the place Margaret mentions in Tape 4 */}
      <Closet position={[4.5, 1.05, -2]} />

      {/* Apartment 4B sign on inside of door */}
      <mesh position={[-0.45, 1.95, 4.91]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.18, 0.18]} />
        <meshStandardMaterial
          map={makeNumberTexture("4B")}
          transparent
        />
      </mesh>
    </group>
  );
}

function Walls({ wallTex }: { wallTex: CanvasTexture }) {
  const matNode = (
    <meshStandardMaterial map={wallTex} color="#3a3530" roughness={0.9} />
  );
  return (
    <group>
      {/* Kitchen — north wall */}
      <mesh receiveShadow position={[0, 1.4, -5]}>
        <planeGeometry args={[10, 2.8]} />
        {matNode}
      </mesh>
      {/* Kitchen — south wall */}
      <mesh receiveShadow position={[0, 1.4, 5]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[10, 2.8]} />
        {matNode}
      </mesh>
      {/* Kitchen — west wall */}
      <mesh receiveShadow position={[-5, 1.4, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[10, 2.8]} />
        {matNode}
      </mesh>
      {/* East partition between kitchen and bedroom — split into segments
          leaving a doorway gap at z = 2.0..3.5 (south end, near spawn).
          Built as thin BOXES so they're solid from both kitchen AND bedroom side.
          Single-sided planes were invisible from the bedroom side, letting the
          player see straight back into the kitchen. */}
      {/* Partition north segment (z = -4.7 to z = 2.0) — long stretch behind closet */}
      <mesh receiveShadow castShadow position={[5, 1.4, -1.35]}>
        <boxGeometry args={[0.12, 2.8, 6.7]} />
        <meshStandardMaterial map={wallTex} color="#3a3530" roughness={0.9} />
      </mesh>
      {/* Partition south segment (z = 3.5 to z = 4.7) — short stub south of doorway */}
      <mesh receiveShadow castShadow position={[5, 1.4, 4.1]}>
        <boxGeometry args={[0.12, 2.8, 1.2]} />
        <meshStandardMaterial map={wallTex} color="#3a3530" roughness={0.9} />
      </mesh>
      {/* Partition header above doorway (z = 2.0 to 3.5, y = 2.1+) */}
      <mesh receiveShadow castShadow position={[5, 2.45, 2.75]}>
        <boxGeometry args={[0.12, 0.7, 1.5]} />
        <meshStandardMaterial map={wallTex} color="#3a3530" roughness={0.9} />
      </mesh>

      {/* Bedroom — east wall (far side, x = 9) */}
      <mesh receiveShadow position={[9, 1.4, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[10, 2.8]} />
        <meshStandardMaterial map={wallTex} color="#34302c" roughness={0.92} />
      </mesh>
      {/* Bedroom — north wall (x = 5..9, z = -5) */}
      <mesh receiveShadow position={[7, 1.4, -5]}>
        <planeGeometry args={[4, 2.8]} />
        <meshStandardMaterial map={wallTex} color="#34302c" roughness={0.92} />
      </mesh>
      {/* Bedroom — south wall */}
      <mesh receiveShadow position={[7, 1.4, 5]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[4, 2.8]} />
        <meshStandardMaterial map={wallTex} color="#34302c" roughness={0.92} />
      </mesh>
    </group>
  );
}

function KitchenIsland({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Base cabinet */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2.4, 0.9, 1.0]} />
        <meshStandardMaterial color="#2a1a10" roughness={0.85} />
      </mesh>
      {/* Counter top */}
      <mesh castShadow receiveShadow position={[0, 0.47, 0]}>
        <boxGeometry args={[2.45, 0.05, 1.05]} />
        <meshStandardMaterial color="#3b3438" roughness={0.4} metalness={0.2} />
      </mesh>
      {/* Cabinet handles */}
      {[-0.6, -0.2, 0.2, 0.6].map((x) => (
        <mesh key={x} position={[x, 0, 0.51]}>
          <boxGeometry args={[0.05, 0.04, 0.02]} />
          <meshStandardMaterial color="#a0763a" metalness={0.5} />
        </mesh>
      ))}
      {/* A coffee mug on the counter */}
      <mesh castShadow position={[0.5, 0.55, 0.2]}>
        <cylinderGeometry args={[0.05, 0.045, 0.1, 12]} />
        <meshStandardMaterial color="#d8d2c2" roughness={0.6} />
      </mesh>
    </group>
  );
}

function WallCounter({
  position,
  length,
  hasSink,
  axis,
}: {
  position: [number, number, number];
  length: number;
  hasSink?: boolean;
  axis: "x" | "z";
}) {
  const w = axis === "x" ? length * 2 : 0.6;
  const d = axis === "x" ? 0.6 : length * 2;
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, 0.9, d]} />
        <meshStandardMaterial color="#2a1a10" roughness={0.85} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 0.47, 0]}>
        <boxGeometry args={[w + 0.05, 0.05, d + 0.05]} />
        <meshStandardMaterial color="#3b3438" roughness={0.4} metalness={0.2} />
      </mesh>
      {hasSink && (
        <>
          {/* Sink basin */}
          <mesh position={[0, 0.49, 0]}>
            <boxGeometry args={[0.4, 0.02, 0.55]} />
            <meshStandardMaterial color="#0a0a08" />
          </mesh>
          {/* Faucet */}
          <mesh castShadow position={[0.05, 0.65, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.3, 8]} />
            <meshStandardMaterial color="#a0a0a0" metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh castShadow position={[0.05, 0.78, 0.06]} rotation={[Math.PI / 2.2, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.12, 8]} />
            <meshStandardMaterial color="#a0a0a0" metalness={0.7} roughness={0.3} />
          </mesh>
        </>
      )}
    </group>
  );
}

function Refrigerator({ position }: { position: [number, number, number] }) {
  // Once the color-matcher is solved the fridge swings open on its own,
  // exposing what Mrs. Hollis kept inside — and the next tape.
  const open = usePuzzleStore((s) => s.solvedPuzzles.has("color-matcher"));
  return (
    <group position={position}>
      {/* Body — built as a hollow shell so the interior is visible when open */}
      {/* Back wall */}
      <mesh receiveShadow position={[0, 0, -0.4]}>
        <boxGeometry args={[1.0, 1.7, 0.04]} />
        <meshStandardMaterial color={open ? "#3a1a18" : "#d8d2c2"} roughness={0.6} />
      </mesh>
      {/* Left side */}
      <mesh receiveShadow position={[-0.48, 0, 0]}>
        <boxGeometry args={[0.04, 1.7, 0.8]} />
        <meshStandardMaterial color="#d8d2c2" roughness={0.6} />
      </mesh>
      {/* Right side */}
      <mesh receiveShadow position={[0.48, 0, 0]}>
        <boxGeometry args={[0.04, 1.7, 0.8]} />
        <meshStandardMaterial color="#d8d2c2" roughness={0.6} />
      </mesh>
      {/* Top */}
      <mesh receiveShadow castShadow position={[0, 0.83, 0]}>
        <boxGeometry args={[1.0, 0.04, 0.8]} />
        <meshStandardMaterial color="#d8d2c2" roughness={0.6} />
      </mesh>
      {/* Bottom */}
      <mesh receiveShadow position={[0, -0.83, 0]}>
        <boxGeometry args={[1.0, 0.04, 0.8]} />
        <meshStandardMaterial color="#d8d2c2" roughness={0.6} />
      </mesh>

      {/* Two interior shelves (always rendered — hidden behind the door
          when closed, exposed when open) */}
      <mesh receiveShadow position={[0, 0.05, -0.05]}>
        <boxGeometry args={[0.94, 0.025, 0.65]} />
        <meshStandardMaterial color="#a8a499" roughness={0.6} />
      </mesh>
      <mesh receiveShadow position={[0, -0.55, -0.05]}>
        <boxGeometry args={[0.94, 0.025, 0.65]} />
        <meshStandardMaterial color="#a8a499" roughness={0.6} />
      </mesh>

      {/* Door — pivots open on the LEFT hinge when solved */}
      <group position={[-0.5, 0, 0.4]} rotation={[0, open ? -Math.PI / 1.7 : 0, 0]}>
        <mesh castShadow position={[0.5, 0, 0]}>
          <boxGeometry args={[1.0, 1.7, 0.05]} />
          <meshStandardMaterial color="#d8d2c2" roughness={0.6} metalness={0.1} />
        </mesh>
        {/* Right-side door handle */}
        <mesh position={[0.9, 0.3, 0.025]}>
          <boxGeometry args={[0.04, 0.5, 0.04]} />
          <meshStandardMaterial color="#5a3818" />
        </mesh>
        {/* Freezer division line */}
        <mesh position={[0.5, 0.4, 0.026]}>
          <boxGeometry args={[1.01, 0.02, 0.005]} />
          <meshStandardMaterial color="#5a5550" />
        </mesh>
      </group>

      {/* SOLVED: weapons-and-tape reveal inside */}
      {open && (
        <>
          {/* Blood spatter on the back wall (just an emissive dark-red plane) */}
          <mesh position={[0, 0.1, -0.378]}>
            <planeGeometry args={[0.9, 0.8]} />
            <meshStandardMaterial
              color="#5a0808"
              emissive="#3a0808"
              emissiveIntensity={0.2}
              roughness={0.95}
              transparent
              opacity={0.85}
            />
          </mesh>
          {/* Meat cleaver leaning on the upper shelf */}
          <group position={[-0.22, 0.18, -0.06]} rotation={[0, 0.2, 0.3]}>
            <mesh castShadow>
              <boxGeometry args={[0.12, 0.18, 0.02]} />
              <meshStandardMaterial color="#a8a499" metalness={0.8} roughness={0.25} />
            </mesh>
            <mesh castShadow position={[0, -0.11, 0]}>
              <boxGeometry args={[0.025, 0.08, 0.025]} />
              <meshStandardMaterial color="#3a2418" />
            </mesh>
          </group>
          {/* Two kitchen knives — one upright on the upper shelf, one on the lower */}
          <group position={[0.18, 0.16, -0.05]} rotation={[0, 0, -0.3]}>
            <mesh castShadow>
              <boxGeometry args={[0.02, 0.28, 0.005]} />
              <meshStandardMaterial color="#c8c4b8" metalness={0.85} roughness={0.2} />
            </mesh>
            <mesh castShadow position={[0, -0.18, 0]}>
              <boxGeometry args={[0.025, 0.08, 0.02]} />
              <meshStandardMaterial color="#1a1a1a" />
            </mesh>
          </group>
          <group position={[-0.05, -0.42, 0.0]} rotation={[0, 0.4, 0.2]}>
            <mesh castShadow>
              <boxGeometry args={[0.02, 0.24, 0.005]} />
              <meshStandardMaterial color="#c8c4b8" metalness={0.85} roughness={0.2} />
            </mesh>
            <mesh castShadow position={[0, -0.16, 0]}>
              <boxGeometry args={[0.025, 0.07, 0.02]} />
              <meshStandardMaterial color="#1a1a1a" />
            </mesh>
          </group>
          {/* A glass jar with something dark inside */}
          <mesh castShadow position={[0.3, -0.43, -0.1]}>
            <cylinderGeometry args={[0.05, 0.05, 0.13, 16]} />
            <meshStandardMaterial
              color="#1a0408"
              emissive="#3a0808"
              emissiveIntensity={0.2}
              roughness={0.3}
              metalness={0.1}
              transparent
              opacity={0.85}
            />
          </mesh>
          {/* THE CASSETTE TAPE — front-and-center on the lower shelf */}
          <CassetteTape position={[0.05, -0.51, 0.18]} rotation={[0, 0.2, 0]} />
          {/* Cold blue interior light spilling out */}
          <pointLight
            position={[0, 0.1, 0.2]}
            intensity={0.9}
            distance={1.6}
            color="#9ab8d8"
            castShadow={false}
          />
        </>
      )}
    </group>
  );
}

function Stove({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Stove top */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.8, 0.05, 0.6]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.4} metalness={0.3} />
      </mesh>
      {/* 4 burners */}
      {[
        [-0.2, 0.03, -0.15],
        [0.2, 0.03, -0.15],
        [-0.2, 0.03, 0.15],
        [0.2, 0.03, 0.15],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <cylinderGeometry args={[0.07, 0.07, 0.01, 16]} />
          <meshStandardMaterial color="#2a2a2a" />
        </mesh>
      ))}
      {/* Backsplash with knobs */}
      <mesh position={[0, 0.15, -0.32]}>
        <boxGeometry args={[0.8, 0.25, 0.04]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.5} metalness={0.3} />
      </mesh>
      {[-0.3, -0.1, 0.1, 0.3].map((x) => (
        <mesh key={x} position={[x, 0.15, -0.3]}>
          <cylinderGeometry args={[0.025, 0.025, 0.02, 12]} />
          <meshStandardMaterial color="#a0a0a0" metalness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * The spice rack doubles as the color-matcher hint. The 5 jars are the
 * answer to the panel near the front door, in left-to-right order.
 *
 * MUST stay in sync with TARGET in src/ui/ColorMatcher.tsx → currently
 * [Amber · Crimson · Indigo · Forest · Amber] = indices [2, 0, 3, 1, 2].
 */
function SpiceRack({ position }: { position: [number, number, number] }) {
  // Same palette as ColorMatcher.tsx: [Crimson, Forest, Amber, Indigo]
  const COLORS = ["#7a1010", "#1a4438", "#a0763a", "#1a2a48"];
  const TARGET = [2, 0, 3, 1, 2]; // Amber · Crimson · Indigo · Forest · Amber
  return (
    <group position={position}>
      {/* Wooden shelf */}
      <mesh castShadow>
        <boxGeometry args={[0.95, 0.04, 0.12]} />
        <meshStandardMaterial color="#1a0f08" />
      </mesh>
      {/* 5 spice jars in TARGET order — slightly emissive so the colors
          are readable in low light (this is the visual hint). */}
      {TARGET.map((c, i) => {
        const x = -0.36 + i * 0.18;
        return (
          <group key={i} position={[x, 0.08, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.038, 0.038, 0.12, 14]} />
              <meshStandardMaterial
                color={COLORS[c]}
                emissive={COLORS[c]}
                emissiveIntensity={0.18}
                roughness={0.55}
              />
            </mesh>
            {/* Black lid */}
            <mesh castShadow position={[0, 0.07, 0]}>
              <cylinderGeometry args={[0.042, 0.042, 0.02, 14]} />
              <meshStandardMaterial color="#1a1a1a" roughness={0.7} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/**
 * Brass front-door key that spawns at Margaret's body after tape-5 is
 * collected. Pulses with a warm glow so the player can see it from across
 * the room. Disappears once picked up.
 */
function FrontDoorKey({ position }: { position: [number, number, number] }) {
  const collectedTapes = usePuzzleStore((s) => s.collectedTapes);
  const hasKey = usePuzzleStore((s) => s.hasFrontDoorKey);
  const groupRef = useRef<Group>(null);
  const visible = collectedTapes.has("tape-5") && !hasKey;
  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.elapsedTime;
    groupRef.current.rotation.y = t * 1.5;
    groupRef.current.position.y = position[1] + Math.sin(t * 2) * 0.04;
  });
  if (!visible) return null;
  return (
    <group ref={groupRef} position={position}>
      {/* Bow (round head of the key) */}
      <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.04, 0.012, 10, 16]} />
        <meshStandardMaterial
          color="#d8a040"
          metalness={0.85}
          roughness={0.25}
          emissive="#a06010"
          emissiveIntensity={0.6}
        />
      </mesh>
      {/* Shaft */}
      <mesh castShadow position={[0.06, 0, 0]}>
        <boxGeometry args={[0.1, 0.012, 0.012]} />
        <meshStandardMaterial
          color="#d8a040"
          metalness={0.85}
          roughness={0.25}
          emissive="#a06010"
          emissiveIntensity={0.6}
        />
      </mesh>
      {/* Bit (teeth) */}
      <mesh castShadow position={[0.11, -0.022, 0]}>
        <boxGeometry args={[0.03, 0.026, 0.012]} />
        <meshStandardMaterial
          color="#d8a040"
          metalness={0.85}
          roughness={0.25}
          emissive="#a06010"
          emissiveIntensity={0.6}
        />
      </mesh>
      {/* Halo glow */}
      <pointLight
        position={[0, 0, 0]}
        intensity={0.9}
        distance={1.6}
        color="#ffd9a0"
        castShadow={false}
      />
    </group>
  );
}

function MargaretBody({ position }: { position: [number, number, number] }) {
  const visible = usePuzzleStore((s) => s.bodyVisible);
  if (!visible) return null;
  return (
    <group position={position}>
      {/* Torso */}
      <mesh castShadow>
        <boxGeometry args={[0.55, 0.18, 1.2]} />
        <meshStandardMaterial color="#2a1810" roughness={0.95} />
      </mesh>
      {/* Head */}
      <mesh castShadow position={[0, 0, 0.65]}>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshStandardMaterial color="#a09080" roughness={0.95} />
      </mesh>
      {/* Hair / scalp tone */}
      <mesh castShadow position={[0, 0.05, 0.65]}>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshStandardMaterial color="#d8d2c2" roughness={0.95} />
      </mesh>
      {/* Skirt */}
      <mesh castShadow position={[0, 0, -0.4]}>
        <boxGeometry args={[0.55, 0.16, 0.6]} />
        <meshStandardMaterial color="#1a1208" roughness={0.95} />
      </mesh>
      {/* Arm — outflung */}
      <mesh
        castShadow
        position={[0.4, 0, 0.3]}
        rotation={[0, 0, Math.PI / 2.5]}
      >
        <boxGeometry args={[0.5, 0.1, 0.1]} />
        <meshStandardMaterial color="#a09080" roughness={0.95} />
      </mesh>
      {/* Other arm — under */}
      <mesh
        castShadow
        position={[-0.3, 0, 0.2]}
      >
        <boxGeometry args={[0.5, 0.1, 0.1]} />
        <meshStandardMaterial color="#a09080" roughness={0.95} />
      </mesh>
      {/* Subtle dark pool around her — implied blood/grime */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.09, 0]}>
        <circleGeometry args={[0.9, 24]} />
        <meshStandardMaterial color="#0a0608" transparent opacity={0.6} />
      </mesh>
    </group>
  );
}

function DiningTable({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.2, 0.05, 0.8]} />
        <meshStandardMaterial color="#2a1a10" roughness={0.7} />
      </mesh>
      {[
        [-0.5, -0.22, -0.35],
        [0.5, -0.22, -0.35],
        [-0.5, -0.22, 0.35],
        [0.5, -0.22, 0.35],
      ].map((p, i) => (
        <mesh key={i} castShadow position={p as [number, number, number]}>
          <boxGeometry args={[0.06, 0.42, 0.06]} />
          <meshStandardMaterial color="#1a0f08" />
        </mesh>
      ))}
      {/* A single tea set on the table — sinister detail */}
      <mesh castShadow position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.07, 0.06, 0.08, 16]} />
        <meshStandardMaterial color="#d8d2c2" roughness={0.5} />
      </mesh>
      <mesh castShadow position={[0.18, 0.04, 0.1]}>
        <cylinderGeometry args={[0.04, 0.035, 0.05, 12]} />
        <meshStandardMaterial color="#d8d2c2" roughness={0.5} />
      </mesh>
    </group>
  );
}

/**
 * A simple hanging garment — wider rectangular fabric on a hanger top.
 */
function HangingGarment({
  position,
  color,
  width = 0.3,
  height = 0.95,
  tilt = 0,
}: {
  position: [number, number, number];
  color: string;
  width?: number;
  height?: number;
  tilt?: number;
}) {
  return (
    <group position={position} rotation={[0, 0, tilt]}>
      {/* Hanger triangle */}
      <mesh position={[0, height / 2 + 0.04, 0]}>
        <boxGeometry args={[width * 0.7, 0.015, 0.015]} />
        <meshStandardMaterial color="#a0763a" metalness={0.6} />
      </mesh>
      {/* Fabric body */}
      <mesh castShadow>
        <boxGeometry args={[width, height, 0.05]} />
        <meshStandardMaterial color={color} roughness={0.95} />
      </mesh>
      {/* Slight V-cut suggested at top */}
      <mesh position={[0, height / 2 - 0.05, 0.026]}>
        <boxGeometry args={[width * 0.3, 0.04, 0.001]} />
        <meshStandardMaterial color="#0a0604" />
      </mesh>
    </group>
  );
}

/* ============================================================ */
/* Easter eggs — real-killer references for the demo video       */
/* ============================================================ */

/**
 * Tall wooden wardrobe / closet against the east wall. Two doors,
 * one slightly ajar suggesting something inside. The closet Margaret
 * mentions on Tape 4 ("they're real, they're in my closet").
 */
function Closet({ position }: { position: [number, number, number] }) {
  const open = usePuzzleStore((s) => s.solvedPuzzles.has("closet"));
  return (
    <group position={position} rotation={[0, -Math.PI / 2, 0]}>
      {/* Hollow body — 5 inward-facing walls so the interior is real */}
      {/* Back wall */}
      <mesh position={[0, 0, -0.27]} receiveShadow>
        <planeGeometry args={[1.4, 2.1]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.95} />
      </mesh>
      {/* Left interior wall */}
      <mesh position={[-0.69, 0, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[0.54, 2.1]} />
        <meshStandardMaterial color="#241510" roughness={0.9} />
      </mesh>
      {/* Right interior wall */}
      <mesh position={[0.69, 0, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[0.54, 2.1]} />
        <meshStandardMaterial color="#241510" roughness={0.9} />
      </mesh>
      {/* Floor */}
      <mesh position={[0, -1.04, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.38, 0.54]} />
        <meshStandardMaterial color="#0f0805" roughness={0.95} />
      </mesh>
      {/* Ceiling (top from inside) */}
      <mesh position={[0, 1.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.38, 0.54]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.95} />
      </mesh>
      {/* External outline (top + bottom + side trim — visible from outside) */}
      <mesh position={[0, 1.08, 0]} castShadow>
        <boxGeometry args={[1.5, 0.06, 0.6]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.85} />
      </mesh>
      <mesh position={[0, -1.06, 0]} castShadow>
        <boxGeometry args={[1.5, 0.04, 0.6]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.85} />
      </mesh>
      {/* Slim outer side panels — visible from the outside of the closet */}
      <mesh position={[-0.7, 0, 0]} castShadow>
        <boxGeometry args={[0.04, 2.1, 0.55]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.85} />
      </mesh>
      <mesh position={[0.7, 0, 0]} castShadow>
        <boxGeometry args={[0.04, 2.1, 0.55]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.85} />
      </mesh>
      {/* Doors only render when closet is CLOSED. When open, doors disappear
          entirely so the player can see straight through to the tape inside. */}
      {!open && (
        <>
          {/* Left door */}
          <mesh position={[-0.35, 0, 0.28]} castShadow>
            <boxGeometry args={[0.69, 1.95, 0.04]} />
            <meshStandardMaterial color="#3a2418" roughness={0.85} />
          </mesh>
          {/* Left door inset panels */}
          <mesh position={[-0.35, 0.45, 0.302]}>
            <boxGeometry args={[0.55, 0.65, 0.005]} />
            <meshStandardMaterial color="#1a0f08" roughness={0.85} />
          </mesh>
          <mesh position={[-0.35, -0.45, 0.302]}>
            <boxGeometry args={[0.55, 0.65, 0.005]} />
            <meshStandardMaterial color="#1a0f08" roughness={0.85} />
          </mesh>
          {/* Left doorknob */}
          <mesh position={[-0.05, 0, 0.32]}>
            <sphereGeometry args={[0.035, 12, 12]} />
            <meshStandardMaterial color="#a0763a" metalness={0.7} roughness={0.4} />
          </mesh>
          {/* Right door */}
          <mesh position={[0.35, 0, 0.28]} castShadow>
            <boxGeometry args={[0.69, 1.95, 0.04]} />
            <meshStandardMaterial color="#3a2418" roughness={0.85} />
          </mesh>
          {/* Right door inset panels */}
          <mesh position={[0.35, 0.45, 0.302]}>
            <boxGeometry args={[0.55, 0.65, 0.005]} />
            <meshStandardMaterial color="#1a0f08" roughness={0.85} />
          </mesh>
          <mesh position={[0.35, -0.45, 0.302]}>
            <boxGeometry args={[0.55, 0.65, 0.005]} />
            <meshStandardMaterial color="#1a0f08" roughness={0.85} />
          </mesh>
          {/* Right doorknob */}
          <mesh position={[0.05, 0, 0.32]}>
            <sphereGeometry args={[0.035, 12, 12]} />
            <meshStandardMaterial color="#a0763a" metalness={0.7} roughness={0.4} />
          </mesh>
        </>
      )}
      {/* Interior contents — visible only when closet is open */}
      {open && (
        <>
          {/* Hanging rod across the upper interior */}
          <mesh position={[0, 0.78, -0.1]}>
            <cylinderGeometry args={[0.012, 0.012, 1.3, 8]} />
            <meshStandardMaterial color="#a0763a" metalness={0.6} roughness={0.4} />
          </mesh>
          {/* Three garments hanging at slight offsets — wider, more visible */}
          <HangingGarment position={[-0.42, 0.12, -0.08]} color="#2a1810" width={0.36} height={1.1} />
          <HangingGarment position={[-0.05, 0.10, -0.05]} color="#1a1814" width={0.34} height={1.0} tilt={-0.04} />
          <HangingGarment position={[0.38, 0.14, -0.08]} color="#3a1a08" width={0.36} height={1.05} tilt={0.05} />
          {/* Shelf above the rod with stacked boxes */}
          <mesh position={[0, 0.92, -0.08]}>
            <boxGeometry args={[1.32, 0.025, 0.4]} />
            <meshStandardMaterial color="#241510" roughness={0.9} />
          </mesh>
          <mesh position={[-0.35, 0.99, -0.1]} castShadow>
            <boxGeometry args={[0.42, 0.16, 0.34]} />
            <meshStandardMaterial color="#3a2418" roughness={0.95} />
          </mesh>
          <mesh position={[0.25, 0.98, -0.05]} castShadow>
            <boxGeometry args={[0.32, 0.14, 0.28]} />
            <meshStandardMaterial color="#1a0f08" roughness={0.95} />
          </mesh>
          {/* Pair of shoes on the floor */}
          <mesh position={[-0.32, -0.96, 0.08]} castShadow>
            <boxGeometry args={[0.18, 0.08, 0.32]} />
            <meshStandardMaterial color="#1a0f08" roughness={0.95} />
          </mesh>
          <mesh position={[-0.1, -0.96, 0.08]} castShadow>
            <boxGeometry args={[0.18, 0.08, 0.32]} />
            <meshStandardMaterial color="#1a0f08" roughness={0.95} />
          </mesh>
          {/* Hatbox on the floor */}
          <mesh position={[0.4, -0.92, -0.08]} castShadow>
            <cylinderGeometry args={[0.15, 0.15, 0.18, 16]} />
            <meshStandardMaterial color="#5a3818" roughness={0.85} />
          </mesh>
          {/* Warm sodium glow inside — pools light around the floor where the tape sits */}
          <pointLight
            position={[0.1, -0.5, 0.15]}
            intensity={1.2}
            distance={1.3}
            color="#ffd9a0"
            castShadow={false}
          />
          {/* A faint cooler fill light from up high to outline the garments */}
          <pointLight
            position={[0, 0.6, 0.15]}
            intensity={0.4}
            distance={1}
            color="#7088a0"
            castShadow={false}
          />
        </>
      )}
    </group>
  );
}

function PolaroidWall({ position }: { position: [number, number, number] }) {
  const polTex = useMemo(() => makePolaroidTexture(), []);
  // 3x3 grid of polaroids on the east wall
  const slots = [-0.5, 0, 0.5];
  return (
    <group position={position} rotation={[0, -Math.PI / 2, 0]}>
      {slots.map((y) =>
        slots.map((x) => (
          <mesh
            key={`${x}-${y}`}
            position={[x * 0.45, y * 0.45, 0.005]}
            rotation={[0, 0, (Math.random() - 0.5) * 0.08]}
          >
            <planeGeometry args={[0.32, 0.38]} />
            <meshStandardMaterial map={polTex} roughness={0.85} />
          </mesh>
        )),
      )}
    </group>
  );
}

function ChestFreezer({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.4, 0.85, 0.7]} />
        <meshStandardMaterial color="#c8c4b8" roughness={0.7} />
      </mesh>
      {/* Lid */}
      <mesh castShadow position={[0, 0.43, 0]}>
        <boxGeometry args={[1.42, 0.04, 0.72]} />
        <meshStandardMaterial color="#a8a499" roughness={0.7} />
      </mesh>
      {/* Padlock */}
      <mesh castShadow position={[0, 0.43, 0.36]}>
        <boxGeometry args={[0.06, 0.08, 0.025]} />
        <meshStandardMaterial color="#1a1a1a" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Latch */}
      <mesh position={[0, 0.43, 0.32]}>
        <boxGeometry args={[0.12, 0.02, 0.08]} />
        <meshStandardMaterial color="#5a5550" metalness={0.5} />
      </mesh>
    </group>
  );
}

function FromHellLetter({ position }: { position: [number, number, number] }) {
  const tex = useMemo(() => makeFromHellLetterTexture(), []);
  return (
    <mesh
      position={position}
      rotation={[-Math.PI / 2, 0, 0.18]}
      castShadow
    >
      <planeGeometry args={[0.22, 0.28]} />
      <meshStandardMaterial map={tex} roughness={0.85} />
    </mesh>
  );
}

function makePolaroidTexture(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 160;
  const ctx = c.getContext("2d")!;
  // White polaroid border
  ctx.fillStyle = "#e8e2d2";
  ctx.fillRect(0, 0, 128, 160);
  // Photo area
  ctx.fillStyle = "#1a1a1a";
  ctx.fillRect(8, 8, 112, 120);
  // Faked face — dark oval on a slightly brighter background
  const grad = ctx.createRadialGradient(64, 60, 5, 64, 60, 50);
  grad.addColorStop(0, "#5a4838");
  grad.addColorStop(1, "#1a1208");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(64, 60, 30, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  // Big red X across the entire photo (BTK trophy convention)
  ctx.strokeStyle = "rgba(140, 20, 20, 0.92)";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(8, 8);
  ctx.lineTo(120, 128);
  ctx.moveTo(120, 8);
  ctx.lineTo(8, 128);
  ctx.stroke();
  // Caption
  ctx.fillStyle = "#1a0f08";
  ctx.font = "italic 14px serif";
  ctx.textAlign = "center";
  ctx.fillText("apt 4A — '" + (60 + Math.floor(Math.random() * 40)), 64, 148);
  return new CanvasTexture(c);
}

function makeFromHellLetterTexture(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 220;
  c.height = 280;
  const ctx = c.getContext("2d")!;
  // Aged paper
  const grad = ctx.createLinearGradient(0, 0, 0, 280);
  grad.addColorStop(0, "#d8d2c2");
  grad.addColorStop(1, "#a09684");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 220, 280);
  // Coffee stain
  const stain = ctx.createRadialGradient(160, 180, 5, 160, 180, 50);
  stain.addColorStop(0, "rgba(80, 40, 20, 0.45)");
  stain.addColorStop(1, "rgba(80, 40, 20, 0)");
  ctx.fillStyle = stain;
  ctx.fillRect(110, 130, 100, 100);
  // Heading in red
  ctx.fillStyle = "#7a1010";
  ctx.font = "italic bold 22px serif";
  ctx.textAlign = "left";
  ctx.fillText("From Hell", 20, 36);
  // Body text — scratchy hand-drawn lines
  ctx.fillStyle = "rgba(40, 20, 10, 0.8)";
  for (let i = 0; i < 8; i++) {
    const y = 70 + i * 22;
    ctx.fillRect(20, y, 140 + Math.random() * 50, 3);
  }
  // Signature
  ctx.fillStyle = "#7a1010";
  ctx.font = "italic 18px serif";
  ctx.fillText("yrs truly,", 20, 248);
  ctx.fillText("M.", 20, 268);
  return new CanvasTexture(c);
}

function MedicineCabinet({ position }: { position: [number, number, number] }) {
  const solved = usePuzzleStore((s) => s.solvedPuzzles.has("medicine-cabinet"));
  // Wall-mounted on west wall. Local +Z points east (into room) after the parent rotation.
  // Frame footprint: 0.5 wide (X), 0.7 tall (Y), 0.18 deep (Z).
  return (
    <group position={position} rotation={[0, Math.PI / 2, 0]}>
      {/* Outer frame trim — visible whether the cabinet is open or closed */}
      <mesh position={[0, 0.355, 0]} castShadow>
        <boxGeometry args={[0.52, 0.04, 0.2]} />
        <meshStandardMaterial color="#c8c2b2" roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.355, 0]} castShadow>
        <boxGeometry args={[0.52, 0.04, 0.2]} />
        <meshStandardMaterial color="#c8c2b2" roughness={0.6} />
      </mesh>
      <mesh position={[-0.255, 0, 0]} castShadow>
        <boxGeometry args={[0.04, 0.7, 0.2]} />
        <meshStandardMaterial color="#c8c2b2" roughness={0.6} />
      </mesh>
      <mesh position={[0.255, 0, 0]} castShadow>
        <boxGeometry args={[0.04, 0.7, 0.2]} />
        <meshStandardMaterial color="#c8c2b2" roughness={0.6} />
      </mesh>

      {/* Hollow interior — back wall + two shelves (always built, but obscured
          by the mirror door until the puzzle is solved). */}
      <mesh position={[0, 0, -0.085]} receiveShadow>
        <planeGeometry args={[0.46, 0.66]} />
        <meshStandardMaterial color="#1a1814" roughness={0.95} />
      </mesh>
      {/* Top shelf */}
      <mesh position={[0, 0.12, -0.04]} castShadow receiveShadow>
        <boxGeometry args={[0.46, 0.012, 0.16]} />
        <meshStandardMaterial color="#a89884" roughness={0.85} />
      </mesh>
      {/* Bottom shelf */}
      <mesh position={[0, -0.12, -0.04]} castShadow receiveShadow>
        <boxGeometry args={[0.46, 0.012, 0.16]} />
        <meshStandardMaterial color="#a89884" roughness={0.85} />
      </mesh>

      {/* CLOSED: mirror door + brass knob + hinge plates */}
      {!solved && (
        <>
          <mesh position={[0, 0, 0.09]} castShadow>
            <boxGeometry args={[0.46, 0.66, 0.012]} />
            <meshStandardMaterial color="#a8b8c8" metalness={0.85} roughness={0.12} />
          </mesh>
          {/* Knob */}
          <mesh position={[0.18, 0, 0.105]} castShadow>
            <sphereGeometry args={[0.02, 12, 12]} />
            <meshStandardMaterial color="#a0763a" metalness={0.7} roughness={0.35} />
          </mesh>
          {/* Hinge plates on the left edge */}
          <mesh position={[-0.21, 0.22, 0.097]}>
            <boxGeometry args={[0.025, 0.05, 0.012]} />
            <meshStandardMaterial color="#5a5550" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[-0.21, -0.22, 0.097]}>
            <boxGeometry args={[0.025, 0.05, 0.012]} />
            <meshStandardMaterial color="#5a5550" metalness={0.5} roughness={0.4} />
          </mesh>
          {/* Faded "RX" sticker on the mirror */}
          <mesh position={[-0.14, 0.22, 0.097]}>
            <planeGeometry args={[0.08, 0.05]} />
            <meshStandardMaterial color="#d8d2c2" roughness={0.95} transparent opacity={0.85} />
          </mesh>
        </>
      )}

      {/* SOLVED: door + knob removed; reveal interior contents */}
      {solved && (
        <>
          {/* Top shelf — three pill bottles + a small glass tube */}
          <mesh position={[-0.14, 0.18, -0.03]} castShadow>
            <cylinderGeometry args={[0.026, 0.026, 0.085, 14]} />
            <meshStandardMaterial color="#a86838" roughness={0.45} />
          </mesh>
          <mesh position={[-0.05, 0.175, -0.03]} castShadow>
            <cylinderGeometry args={[0.024, 0.024, 0.075, 14]} />
            <meshStandardMaterial color="#d8d2c2" roughness={0.45} />
          </mesh>
          <mesh position={[0.05, 0.18, -0.03]} castShadow>
            <cylinderGeometry args={[0.025, 0.025, 0.08, 14]} />
            <meshStandardMaterial color="#3a4838" roughness={0.45} />
          </mesh>
          <mesh position={[0.16, 0.17, -0.02]} castShadow>
            <cylinderGeometry args={[0.018, 0.02, 0.06, 12]} />
            <meshStandardMaterial color="#a8c8d8" metalness={0.2} roughness={0.2} transparent opacity={0.55} />
          </mesh>

          {/* Bottom shelf — toothbrush, small medicine box, and the cassette tape */}
          <mesh position={[-0.16, -0.06, -0.02]} castShadow>
            <boxGeometry args={[0.18, 0.012, 0.018]} />
            <meshStandardMaterial color="#d8d2c2" roughness={0.7} />
          </mesh>
          <mesh position={[-0.16, -0.045, -0.025]}>
            <boxGeometry args={[0.04, 0.014, 0.024]} />
            <meshStandardMaterial color="#a86838" roughness={0.6} />
          </mesh>
          <mesh position={[0.07, -0.07, -0.03]} castShadow>
            <boxGeometry args={[0.11, 0.06, 0.07]} />
            <meshStandardMaterial color="#3a2418" roughness={0.85} />
          </mesh>
          {/* Cassette tape sitting front-and-center on the bottom shelf */}
          <CassetteTape position={[0, -0.105, 0.01]} />

          {/* Warm sodium glow inside the cabinet pooling on the tape */}
          <pointLight
            position={[0, -0.05, 0.05]}
            intensity={0.7}
            distance={0.7}
            color="#ffd9a0"
            castShadow={false}
          />
        </>
      )}
    </group>
  );
}

/**
 * Small cassette tape mesh used inside the medicine cabinet, the chest, and
 * anywhere we want the player to clearly see what they're picking up.
 */
function CassetteTape({
  position,
  rotation,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  return (
    <group position={position} rotation={rotation ?? [0, 0, 0]}>
      {/* Tape body — small black rectangle */}
      <mesh castShadow>
        <boxGeometry args={[0.11, 0.025, 0.07]} />
        <meshStandardMaterial color="#1a1a18" roughness={0.6} />
      </mesh>
      {/* Label face on top */}
      <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.1, 0.06]} />
        <meshStandardMaterial color="#d8d2c2" roughness={0.85} />
      </mesh>
      {/* Two reels */}
      <mesh position={[-0.022, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.008, 0.014, 14]} />
        <meshStandardMaterial color="#3a2418" roughness={0.6} />
      </mesh>
      <mesh position={[0.022, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.008, 0.014, 14]} />
        <meshStandardMaterial color="#3a2418" roughness={0.6} />
      </mesh>
    </group>
  );
}

function ColorPanel({ position }: { position: [number, number, number] }) {
  const solved = usePuzzleStore((s) => s.solvedPuzzles.has("color-matcher"));
  const COLORS = ["#7a1010", "#1a4438", "#a0763a", "#1a2a48"];
  return (
    <group position={position} rotation={[0, Math.PI, 0]}>
      {/* Backplate */}
      <mesh castShadow>
        <boxGeometry args={[0.7, 0.32, 0.05]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.7} />
      </mesh>
      {/* 5 swatches in a row, faintly emissive */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[-0.28 + i * 0.14, 0, 0.028]}>
          <planeGeometry args={[0.12, 0.18]} />
          <meshStandardMaterial
            color={COLORS[i % COLORS.length]}
            emissive={COLORS[i % COLORS.length]}
            emissiveIntensity={solved ? 0.5 : 0.15}
            roughness={0.4}
          />
        </mesh>
      ))}
      {/* Tiny indicator LED */}
      <mesh position={[0.31, 0.12, 0.03]}>
        <sphereGeometry args={[0.012, 8, 8]} />
        <meshStandardMaterial
          color={solved ? "#3aff7a" : "#7a1010"}
          emissive={solved ? "#3aff7a" : "#7a1010"}
          emissiveIntensity={1}
        />
      </mesh>
    </group>
  );
}

/* ============================================================ */
/* Wooden chest on the dining table — passcode "1957"            */
/* ============================================================ */

function WoodenChest({ position }: { position: [number, number, number] }) {
  const open = usePuzzleStore((s) => s.solvedPuzzles.has("chest"));
  const lidRot = open ? -Math.PI / 2.4 : 0;
  return (
    <group position={position}>
      {/* Chest body — built as 5 wall pieces so the inside is genuinely hollow.
          Outer dim 0.6 × 0.32 × 0.4. Wall thickness 0.04. Interior ≈ 0.52 × 0.28 × 0.32. */}
      {/* Bottom plate */}
      <mesh castShadow receiveShadow position={[0, -0.14, 0]}>
        <boxGeometry args={[0.6, 0.04, 0.4]} />
        <meshStandardMaterial color="#5a3818" roughness={0.85} />
      </mesh>
      {/* Front wall (+Z, the side the player sees first) */}
      <mesh castShadow receiveShadow position={[0, 0, 0.18]}>
        <boxGeometry args={[0.6, 0.32, 0.04]} />
        <meshStandardMaterial color="#5a3818" roughness={0.85} />
      </mesh>
      {/* Back wall (-Z) */}
      <mesh castShadow receiveShadow position={[0, 0, -0.18]}>
        <boxGeometry args={[0.6, 0.32, 0.04]} />
        <meshStandardMaterial color="#5a3818" roughness={0.85} />
      </mesh>
      {/* Left wall (-X) */}
      <mesh castShadow receiveShadow position={[-0.28, 0, 0]}>
        <boxGeometry args={[0.04, 0.32, 0.4]} />
        <meshStandardMaterial color="#4a2810" roughness={0.85} />
      </mesh>
      {/* Right wall (+X) */}
      <mesh castShadow receiveShadow position={[0.28, 0, 0]}>
        <boxGeometry args={[0.04, 0.32, 0.4]} />
        <meshStandardMaterial color="#4a2810" roughness={0.85} />
      </mesh>
      {/* Brass corner reinforcements */}
      {[
        [-0.31, -0.16, -0.21],
        [0.31, -0.16, -0.21],
        [-0.31, -0.16, 0.21],
        [0.31, -0.16, 0.21],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <boxGeometry args={[0.04, 0.06, 0.04]} />
          <meshStandardMaterial color="#a0763a" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
      {/* Brass band around the middle */}
      <mesh position={[0, 0, 0.21]}>
        <boxGeometry args={[0.6, 0.04, 0.005]} />
        <meshStandardMaterial color="#a0763a" metalness={0.7} roughness={0.4} />
      </mesh>
      {/* Brass dial lock on the front */}
      <mesh position={[0, -0.05, 0.205]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.02, 16]} />
        <meshStandardMaterial color="#a0763a" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Hinged lid — pivots around the back-top edge */}
      <group position={[0, 0.16, -0.2]} rotation={[lidRot, 0, 0]}>
        <mesh position={[0, 0.04, 0.2]} castShadow receiveShadow>
          <boxGeometry args={[0.6, 0.08, 0.4]} />
          <meshStandardMaterial color="#5a3818" roughness={0.85} />
        </mesh>
        {/* Lid corner reinforcements */}
        {[
          [-0.31, 0.04, 0.395],
          [0.31, 0.04, 0.395],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]}>
            <boxGeometry args={[0.04, 0.05, 0.04]} />
            <meshStandardMaterial color="#a0763a" metalness={0.7} roughness={0.4} />
          </mesh>
        ))}
      </group>
      {/* Interior contents — only rendered when the chest is open. Bottom of
          the hollow chest is at local y = -0.12 (top of bottom plate). */}
      {open && (
        <>
          {/* Tan velvet liner on the inner floor */}
          <mesh position={[0, -0.117, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[0.52, 0.32]} />
            <meshStandardMaterial color="#7a4828" roughness={0.95} />
          </mesh>

          {/* Stack of three folded letters — sitting on the floor, slight stagger */}
          <mesh position={[-0.08, -0.105, -0.04]} rotation={[0, 0.04, 0]} castShadow>
            <boxGeometry args={[0.32, 0.014, 0.22]} />
            <meshStandardMaterial color="#e8d8b8" roughness={0.95} />
          </mesh>
          <mesh position={[-0.06, -0.091, -0.06]} rotation={[0, -0.06, 0]} castShadow>
            <boxGeometry args={[0.30, 0.014, 0.21]} />
            <meshStandardMaterial color="#d8c8a0" roughness={0.95} />
          </mesh>
          <mesh position={[-0.09, -0.077, -0.05]} rotation={[0, 0.1, 0]} castShadow>
            <boxGeometry args={[0.28, 0.012, 0.20]} />
            <meshStandardMaterial color="#cab898" roughness={0.95} />
          </mesh>

          {/* Faded red ribbon tying the stack — lengthwise + crosswise */}
          <mesh position={[-0.07, -0.066, -0.05]} castShadow>
            <boxGeometry args={[0.04, 0.008, 0.24]} />
            <meshStandardMaterial color="#7a1010" roughness={0.85} />
          </mesh>
          <mesh position={[-0.07, -0.066, -0.05]} castShadow>
            <boxGeometry args={[0.34, 0.008, 0.04]} />
            <meshStandardMaterial color="#7a1010" roughness={0.85} />
          </mesh>

          {/* Silver locket resting on top of the letters */}
          <mesh position={[0.04, -0.058, -0.02]} rotation={[-Math.PI / 2, 0, 0.4]} castShadow>
            <cylinderGeometry args={[0.024, 0.024, 0.008, 16]} />
            <meshStandardMaterial color="#c8c4b8" metalness={0.75} roughness={0.25} />
          </mesh>
          {/* Locket chain — small bead trail */}
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} position={[0.04 + i * 0.014, -0.06, -0.02 + i * 0.012]}>
              <sphereGeometry args={[0.004, 6, 6]} />
              <meshStandardMaterial color="#a8a499" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}

          {/* Sepia framed photo lying flat at the back of the chest */}
          <mesh position={[0.15, -0.106, -0.10]} rotation={[-Math.PI / 2, 0, -0.18]} castShadow>
            <planeGeometry args={[0.1, 0.13]} />
            <meshStandardMaterial color="#8a6a48" roughness={0.85} />
          </mesh>
          <mesh position={[0.15, -0.103, -0.10]} rotation={[-Math.PI / 2, 0, -0.18]}>
            <planeGeometry args={[0.07, 0.1]} />
            <meshStandardMaterial color="#3a2418" roughness={0.95} />
          </mesh>

          {/* THE CASSETTE TAPE — front-and-center, tilted, lit. */}
          <CassetteTape position={[0.06, -0.058, 0.08]} rotation={[0, 0.3, 0]} />

          {/* Warm amber pool light on the contents */}
          <pointLight
            position={[0, 0.08, 0]}
            intensity={0.95}
            distance={0.85}
            color="#ffd9a0"
            castShadow={false}
          />
        </>
      )}
    </group>
  );
}

/* ============================================================ */
/* Fridge magnets — color hint for the color-matcher puzzle      */
/* ============================================================ */

function FridgeMagnets({ position }: { position: [number, number, number] }) {
  // Order MUST match TARGET in src/ui/ColorMatcher.tsx (currently [2,0,3,1,2]).
  // Indices into [Crimson, Forest, Amber, Indigo].
  const COLORS = ["#7a1010", "#1a4438", "#a0763a", "#1a2a48"];
  const TARGET = [2, 0, 3, 1, 2];
  return (
    <group position={position}>
      {TARGET.map((c, i) => {
        const x = -0.34 + i * 0.17;
        return (
          <mesh
            key={i}
            position={[x, 0, 0]}
            castShadow
          >
            <boxGeometry args={[0.13, 0.18, 0.025]} />
            <meshStandardMaterial
              color={COLORS[c]}
              emissive={COLORS[c]}
              emissiveIntensity={0.18}
              roughness={0.3}
            />
          </mesh>
        );
      })}
      {/* Curling note above the magnets — "LEROY'S COLORS" suggested but not legible */}
      <mesh position={[0, 0.16, 0.005]}>
        <planeGeometry args={[0.7, 0.06]} />
        <meshStandardMaterial color="#d8d2c2" roughness={0.95} />
      </mesh>
    </group>
  );
}

/* ============================================================ */
/* Bedroom alcove (x=5..9) — extends 4B with Mrs. Hollis's room  */
/* ============================================================ */

function Bedroom() {
  const bedTex = useMemo(() => makeBedSheetTexture(), []);
  const rugTex = useMemo(() => makePersianRugTexture(), []);
  return (
    <group>
      {/* Persian-style area rug under the bed */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[7.4, 0.005, -3]}>
        <planeGeometry args={[3.2, 2.4]} />
        <meshStandardMaterial map={rugTex} roughness={1} />
      </mesh>

      {/* Single brass-frame bed against the north wall */}
      <Bed position={[7.5, 0.3, -3.8]} sheetTex={bedTex} />

      {/* Nightstand with a brass table lamp */}
      <Nightstand position={[6.0, 0.3, -3.8]} />

      {/* Tall wardrobe / dresser against the east wall */}
      <Wardrobe position={[8.5, 1.05, 0.5]} />

      {/* Vanity mirror above the dresser */}
      <VanityMirror position={[8.93, 1.95, 0.5]} />

      {/* Rocking chair — moved out of new doorway path (was z=3.5, now mid-bedroom) */}
      <RockingChair position={[6.5, 0.4, -1.0]} />

      {/* Three small framed photos hanging in a column near the bed */}
      <FramedPhotos position={[8.93, 1.4, -2]} />

      {/* Wall calendar with year 1957 — replaces the audio reveal of the
          chest combination. Mounted on the north wall above the nightstand. */}
      <Calendar1957 position={[6.0, 1.78, -4.97]} />

      {/* Faint moonlight pouring into the room from a small window on east wall */}
      <BedroomWindow position={[8.93, 1.5, 2.5]} />

      {/* Ambient bedroom lighting — slightly cooler than the kitchen */}
      <ambientLight intensity={0.1} color="#3a4250" />
      {/* Single warm bedside-lamp glow */}
      <pointLight
        position={[6.0, 1.0, -3.6]}
        intensity={0.6}
        distance={3}
        color="#a0763a"
        castShadow={false}
      />
    </group>
  );
}

function Bed({ position, sheetTex }: { position: [number, number, number]; sheetTex: CanvasTexture }) {
  return (
    <group position={position}>
      {/* Mattress */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.9, 0.22, 1.2]} />
        <meshStandardMaterial color="#d8d2c2" roughness={0.85} />
      </mesh>
      {/* Sheet on top */}
      <mesh position={[0, 0.13, 0]} receiveShadow>
        <planeGeometry args={[1.85, 1.15]} />
        <meshStandardMaterial map={sheetTex} roughness={0.95} side={2} />
      </mesh>
      {/* Pillow */}
      <mesh castShadow position={[0, 0.18, -0.4]}>
        <boxGeometry args={[1.7, 0.1, 0.3]} />
        <meshStandardMaterial color="#e8e2d2" roughness={0.95} />
      </mesh>
      {/* Folded blanket at the foot */}
      <mesh castShadow position={[0, 0.16, 0.42]}>
        <boxGeometry args={[1.85, 0.06, 0.3]} />
        <meshStandardMaterial color="#3a1a14" roughness={0.95} />
      </mesh>
      {/* Brass headboard */}
      <mesh castShadow position={[0, 0.55, -0.62]}>
        <boxGeometry args={[1.95, 0.7, 0.04]} />
        <meshStandardMaterial color="#5a3818" roughness={0.5} metalness={0.5} />
      </mesh>
      {/* Brass headboard rails — three vertical bars */}
      {[-0.7, 0, 0.7].map((x) => (
        <mesh key={x} castShadow position={[x, 0.55, -0.6]}>
          <cylinderGeometry args={[0.018, 0.018, 0.7, 8]} />
          <meshStandardMaterial color="#a0763a" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      {/* Bed legs */}
      {[
        [-0.92, -0.25, -0.55],
        [0.92, -0.25, -0.55],
        [-0.92, -0.25, 0.55],
        [0.92, -0.25, 0.55],
      ].map((p, i) => (
        <mesh key={i} castShadow position={p as [number, number, number]}>
          <cylinderGeometry args={[0.04, 0.04, 0.3, 8]} />
          <meshStandardMaterial color="#a0763a" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function Nightstand({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.5, 0.55, 0.45]} />
        <meshStandardMaterial color="#3a2418" roughness={0.85} />
      </mesh>
      {/* Drawer */}
      <mesh position={[0, 0.05, 0.226]}>
        <boxGeometry args={[0.42, 0.18, 0.005]} />
        <meshStandardMaterial color="#241510" roughness={0.85} />
      </mesh>
      {/* Drawer handle */}
      <mesh position={[0, 0.05, 0.235]}>
        <boxGeometry args={[0.06, 0.02, 0.015]} />
        <meshStandardMaterial color="#a0763a" metalness={0.7} />
      </mesh>
      {/* Lamp base on top */}
      <mesh castShadow position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 0.05, 12]} />
        <meshStandardMaterial color="#1a0f08" />
      </mesh>
      {/* Lamp stem */}
      <mesh castShadow position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.32, 8]} />
        <meshStandardMaterial color="#1a0f08" />
      </mesh>
      {/* Lampshade */}
      <mesh castShadow position={[0, 0.7, 0]}>
        <coneGeometry args={[0.16, 0.22, 16, 1, true]} />
        <meshStandardMaterial
          color="#5a3826"
          roughness={0.9}
          emissive="#3a1a08"
          emissiveIntensity={0.5}
          side={2}
        />
      </mesh>
      {/* Glass of water */}
      <mesh castShadow position={[0.18, 0.32, 0.05]}>
        <cylinderGeometry args={[0.035, 0.035, 0.08, 12]} />
        <meshStandardMaterial
          color="#d8d2c2"
          metalness={0.1}
          roughness={0.05}
          transparent
          opacity={0.45}
        />
      </mesh>
      {/* A small framed photo */}
      <mesh castShadow position={[-0.15, 0.34, 0.1]} rotation={[0, 0.3, 0]}>
        <boxGeometry args={[0.08, 0.1, 0.015]} />
        <meshStandardMaterial color="#1a0f08" />
      </mesh>
    </group>
  );
}

function Wardrobe({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.6, 1.95, 1.4]} />
        <meshStandardMaterial color="#2a1810" roughness={0.85} />
      </mesh>
      {/* Two front doors */}
      <mesh position={[-0.31, 0.45, -0.35]}>
        <boxGeometry args={[0.005, 1, 0.65]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.85} />
      </mesh>
      <mesh position={[-0.31, 0.45, 0.35]}>
        <boxGeometry args={[0.005, 1, 0.65]} />
        <meshStandardMaterial color="#1a0f08" roughness={0.85} />
      </mesh>
      {/* 3 drawers at the bottom */}
      {[-0.6, -0.3, 0].map((y) => (
        <mesh key={y} position={[-0.31, y, 0]}>
          <boxGeometry args={[0.005, 0.27, 1.3]} />
          <meshStandardMaterial color="#1a0f08" roughness={0.85} />
        </mesh>
      ))}
      {/* Brass handles */}
      {[-0.6, -0.3, 0].map((y) => (
        <mesh key={`h-${y}`} position={[-0.32, y, 0]}>
          <boxGeometry args={[0.015, 0.04, 0.18]} />
          <meshStandardMaterial color="#a0763a" metalness={0.7} />
        </mesh>
      ))}
      {/* Door knobs */}
      <mesh position={[-0.32, 0.45, -0.05]}>
        <sphereGeometry args={[0.025, 12, 12]} />
        <meshStandardMaterial color="#a0763a" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[-0.32, 0.45, 0.05]}>
        <sphereGeometry args={[0.025, 12, 12]} />
        <meshStandardMaterial color="#a0763a" metalness={0.7} roughness={0.4} />
      </mesh>
    </group>
  );
}

function VanityMirror({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, -Math.PI / 2, 0]}>
      {/* Frame */}
      <mesh castShadow>
        <boxGeometry args={[0.55, 0.7, 0.04]} />
        <meshStandardMaterial color="#3a1a08" roughness={0.7} metalness={0.1} />
      </mesh>
      {/* Mirror surface */}
      <mesh position={[0, 0, 0.022]}>
        <planeGeometry args={[0.48, 0.62]} />
        <meshStandardMaterial color="#a8b8c8" metalness={0.6} roughness={0.15} />
      </mesh>
      {/* Inner gold trim */}
      <mesh position={[0, 0, 0.025]}>
        <ringGeometry args={[0.24, 0.27, 4]} />
        <meshBasicMaterial color="#a0763a" />
      </mesh>
    </group>
  );
}

function RockingChair({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Seat */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.5, 0.06, 0.5]} />
        <meshStandardMaterial color="#3a2418" roughness={0.85} />
      </mesh>
      {/* Backrest */}
      <mesh castShadow position={[0, 0.4, -0.22]} rotation={[0.15, 0, 0]}>
        <boxGeometry args={[0.5, 0.7, 0.05]} />
        <meshStandardMaterial color="#3a2418" roughness={0.85} />
      </mesh>
      {/* Arms */}
      <mesh castShadow position={[-0.27, 0.18, -0.05]}>
        <boxGeometry args={[0.05, 0.3, 0.45]} />
        <meshStandardMaterial color="#3a2418" />
      </mesh>
      <mesh castShadow position={[0.27, 0.18, -0.05]}>
        <boxGeometry args={[0.05, 0.3, 0.45]} />
        <meshStandardMaterial color="#3a2418" />
      </mesh>
      {/* Curved rockers */}
      <mesh position={[0, -0.32, -0.2]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.4, 0.025, 8, 16, Math.PI]} />
        <meshStandardMaterial color="#1a0f08" />
      </mesh>
      <mesh position={[0, -0.32, 0.2]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.4, 0.025, 8, 16, Math.PI]} />
        <meshStandardMaterial color="#1a0f08" />
      </mesh>
      {/* A throw blanket draped over the back */}
      <mesh castShadow position={[0, 0.45, -0.2]} rotation={[0.18, 0, 0]}>
        <boxGeometry args={[0.45, 0.4, 0.06]} />
        <meshStandardMaterial color="#5a3818" roughness={0.95} />
      </mesh>
    </group>
  );
}

function FramedPhotos({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, -Math.PI / 2, 0]}>
      {[0.4, 0, -0.4].map((y, i) => (
        <group key={i} position={[0, y, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.32, 0.3, 0.02]} />
            <meshStandardMaterial color="#1a0f08" />
          </mesh>
          <mesh position={[0, 0, 0.012]}>
            <planeGeometry args={[0.27, 0.25]} />
            <meshStandardMaterial color={i === 1 ? "#3a2a1a" : "#2a1a18"} roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Wall calendar with the year 1957 visible.
 * Replaces the audio reveal of the chest combination — the player has to
 * find the calendar in the bedroom and read the year for themselves.
 * Mounted on the north bedroom wall, facing south (+Z).
 */
function Calendar1957({ position }: { position: [number, number, number] }) {
  const tex = useMemo(() => makeCalendar1957Texture(), []);
  return (
    <group position={position}>
      {/* Cream backing card */}
      <mesh castShadow>
        <boxGeometry args={[0.5, 0.7, 0.02]} />
        <meshStandardMaterial color="#e8d8b8" roughness={0.85} />
      </mesh>
      {/* Printed face — facing south into the room */}
      <mesh position={[0, 0, 0.012]}>
        <planeGeometry args={[0.46, 0.66]} />
        <meshStandardMaterial map={tex} roughness={0.85} />
      </mesh>
      {/* Brass nail at the top */}
      <mesh position={[0, 0.32, 0.014]}>
        <sphereGeometry args={[0.012, 10, 10]} />
        <meshStandardMaterial color="#a0763a" metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
}

function makeCalendar1957Texture(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 460;
  c.height = 660;
  const ctx = c.getContext("2d")!;
  // Aged cream paper
  const grad = ctx.createLinearGradient(0, 0, 0, 660);
  grad.addColorStop(0, "#f0e4cc");
  grad.addColorStop(1, "#d8c8a0");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 460, 660);
  // Subtle mottling for paper texture
  for (let i = 0; i < 150; i++) {
    ctx.fillStyle = `rgba(120, 90, 50, ${0.02 + Math.random() * 0.05})`;
    const r = 6 + Math.random() * 14;
    ctx.beginPath();
    ctx.arc(Math.random() * 460, Math.random() * 660, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Top banner
  ctx.fillStyle = "#7a1010";
  ctx.fillRect(0, 0, 460, 80);
  ctx.fillStyle = "#f0e4cc";
  ctx.font = "bold 38px serif";
  ctx.textAlign = "center";
  ctx.fillText("MAY", 230, 56);
  // BIG year — what the player needs
  ctx.fillStyle = "#1a0f08";
  ctx.font = "bold 130px serif";
  ctx.fillText("1957", 230, 220);
  // Days-of-week header
  const days = ["S", "M", "T", "W", "T", "F", "S"];
  ctx.fillStyle = "#7a1010";
  ctx.font = "bold 22px serif";
  for (let i = 0; i < 7; i++) {
    ctx.fillText(days[i], 50 + i * 60, 290);
  }
  // Day grid (May 1957 starts on a Wednesday — irrelevant but fine)
  ctx.fillStyle = "#1a0f08";
  ctx.font = "20px serif";
  let day = 1;
  const startCol = 3; // Wed
  for (let row = 0; row < 6 && day <= 31; row++) {
    for (let col = 0; col < 7 && day <= 31; col++) {
      if (row === 0 && col < startCol) continue;
      ctx.fillText(String(day), 50 + col * 60, 330 + row * 38);
      day++;
    }
  }
  // Bottom signature line — faint
  ctx.fillStyle = "rgba(80, 40, 20, 0.5)";
  ctx.font = "italic 16px serif";
  ctx.fillText("Hollis Building · 4B", 230, 620);
  return new CanvasTexture(c);
}

function BedroomWindow({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, -Math.PI / 2, 0]}>
      {/* Window pane — emissive cool moonlight */}
      <mesh>
        <planeGeometry args={[1.0, 0.9]} />
        <meshStandardMaterial
          color="#1a2a3a"
          emissive="#5a7090"
          emissiveIntensity={0.6}
          roughness={0.2}
        />
      </mesh>
      {/* Frame trim */}
      <mesh position={[0, 0, 0.005]}>
        <boxGeometry args={[1.05, 0.04, 0.01]} />
        <meshStandardMaterial color="#1a0f08" />
      </mesh>
      <mesh position={[0, 0, 0.005]}>
        <boxGeometry args={[0.04, 0.95, 0.01]} />
        <meshStandardMaterial color="#1a0f08" />
      </mesh>
    </group>
  );
}

/* ---- Procedural textures for the bedroom ---- */

function makeBedSheetTexture(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#d8d2c2";
  ctx.fillRect(0, 0, 256, 256);
  // Faint stripe pattern
  ctx.strokeStyle = "rgba(120, 100, 80, 0.18)";
  ctx.lineWidth = 1;
  for (let x = 0; x < 256; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  // Light stains
  for (let i = 0; i < 8; i++) {
    const cx = Math.random() * 256;
    const cy = Math.random() * 256;
    const r = 8 + Math.random() * 20;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, "rgba(140, 110, 80, 0.18)");
    g.addColorStop(1, "rgba(140, 110, 80, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  return new CanvasTexture(c);
}

function makePersianRugTexture(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  // Deep red base
  ctx.fillStyle = "#5a1818";
  ctx.fillRect(0, 0, 256, 256);
  // Border
  ctx.strokeStyle = "#a0763a";
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 240, 240);
  ctx.strokeStyle = "#3a0a0a";
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, 216, 216);
  // Inner pattern — diamond medallion
  ctx.fillStyle = "#a0763a";
  ctx.beginPath();
  ctx.moveTo(128, 60);
  ctx.lineTo(196, 128);
  ctx.lineTo(128, 196);
  ctx.lineTo(60, 128);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#1a4438";
  ctx.beginPath();
  ctx.moveTo(128, 90);
  ctx.lineTo(166, 128);
  ctx.lineTo(128, 166);
  ctx.lineTo(90, 128);
  ctx.closePath();
  ctx.fill();
  // Corner motifs
  for (const [x, y] of [
    [40, 40],
    [216, 40],
    [40, 216],
    [216, 216],
  ]) {
    ctx.fillStyle = "#a0763a";
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  // Grain noise
  for (let i = 0; i < 800; i++) {
    ctx.fillStyle = `rgba(0, 0, 0, ${Math.random() * 0.1})`;
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 1, 1);
  }
  return new CanvasTexture(c);
}

function FrontDoor({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.95, 2.1, 0.06]} />
        <meshStandardMaterial color="#2a1208" roughness={0.85} />
      </mesh>
      <mesh position={[0.35, 0, 0.045]}>
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshStandardMaterial color="#a0763a" metalness={0.7} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.1, -0.005]}>
        <boxGeometry args={[1.05, 0.08, 0.05]} />
        <meshStandardMaterial color="#1a0f08" />
      </mesh>
    </group>
  );
}

/* ============================================================ */
/* Procedural textures                                          */
/* ============================================================ */

function makeKitchenTileTexture(): CanvasTexture {
  const SIZE = 512;
  const c = document.createElement("canvas");
  c.width = SIZE;
  c.height = SIZE;
  const ctx = c.getContext("2d")!;
  // Base
  ctx.fillStyle = "#3a3833";
  ctx.fillRect(0, 0, SIZE, SIZE);
  // Tile pattern
  const tile = 64;
  for (let y = 0; y < SIZE; y += tile) {
    for (let x = 0; x < SIZE; x += tile) {
      const shade = 50 + Math.floor(Math.random() * 25);
      ctx.fillStyle = `rgb(${shade + 4}, ${shade + 2}, ${shade})`;
      ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
      // Grout
      ctx.fillStyle = "#0a0808";
      ctx.fillRect(x, y, tile, 2);
      ctx.fillRect(x, y, 2, tile);
    }
  }
  // Stains and grime
  for (let i = 0; i < 8; i++) {
    const cx = Math.random() * SIZE;
    const cy = Math.random() * SIZE;
    const r = 15 + Math.random() * 50;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, "rgba(40, 20, 10, 0.45)");
    g.addColorStop(1, "rgba(40, 20, 10, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(2, 2);
  return t;
}

function makeKitchenWallTexture(): CanvasTexture {
  const SIZE = 512;
  const c = document.createElement("canvas");
  c.width = SIZE;
  c.height = SIZE;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#3a3530";
  ctx.fillRect(0, 0, SIZE, SIZE);
  // Subway tile pattern in lower half
  const halfH = SIZE / 2;
  const tw = 56;
  const th = 28;
  for (let y = halfH; y < SIZE; y += th) {
    const offset = ((y - halfH) / th) % 2 === 0 ? 0 : tw / 2;
    for (let x = -offset; x < SIZE; x += tw) {
      ctx.fillStyle = "#a09684";
      ctx.fillRect(x + 1, y + 1, tw - 2, th - 2);
      // Grout
      ctx.fillStyle = "#1a1816";
      ctx.fillRect(x, y, tw, 1);
      ctx.fillRect(x, y, 1, th);
    }
  }
  // Above tiles, distressed paint
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  for (let i = 0; i < 30; i++) {
    ctx.fillRect(Math.random() * SIZE, Math.random() * halfH, 3, 1);
  }
  // Water stains in upper half
  for (let i = 0; i < 4; i++) {
    const cx = Math.random() * SIZE;
    const cy = Math.random() * halfH;
    const r = 50 + Math.random() * 80;
    const g = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r);
    g.addColorStop(0, "rgba(60, 30, 10, 0.5)");
    g.addColorStop(1, "rgba(60, 30, 10, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(1.5, 1);
  return t;
}

function makeNumberTexture(label: string): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#a0763a";
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "#5a3818";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 124, 124);
  ctx.fillStyle = "#1a0f08";
  ctx.font = "bold 80px serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 64, 70);
  return new CanvasTexture(c);
}
