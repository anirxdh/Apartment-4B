/**
 * Apartment 3B — the player's apartment.
 * Cold-open wake scene + final loop scene.
 *
 * Scope (Phase 2):
 * - A small living room with a couch, coffee table (with lighter), wall clock at 2:47 AM, rain-streaked window
 * - Door leading to the stairs (will become interactable in Phase 4)
 * - All geometry is primitives for now; Sketchfab models swap in later
 */
export function Apt3B() {
  return (
    <group>
      {/* Floor */}
      <mesh receiveShadow position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#3b2e26" roughness={0.95} />
      </mesh>

      {/* Walls — simple box room */}
      <Walls />

      {/* Couch */}
      <Couch position={[0, 0.4, -2]} />

      {/* Coffee table */}
      <CoffeeTable position={[0, 0.35, -0.6]} />

      {/* Wall clock — will read 2:47 AM via texture in a later phase */}
      <WallClock position={[0, 2.3, -4.9]} />

      {/* Window with rainy backdrop (placeholder) */}
      <mesh position={[3.95, 1.6, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[2, 1.6]} />
        <meshBasicMaterial color="#0a1822" />
      </mesh>

      {/* Door to stairs (placeholder) */}
      <mesh position={[-3.95, 1.05, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <boxGeometry args={[0.05, 2.1, 0.9]} />
        <meshStandardMaterial color="#2d1f17" roughness={0.9} />
      </mesh>

      {/* Very faint fill so the room isn't pitch black if lighter is off */}
      <ambientLight intensity={0.04} color="#5a6470" />
    </group>
  );
}

function Walls() {
  const wallMat = <meshStandardMaterial color="#3b4438" roughness={0.95} />;
  return (
    <group>
      {/* North */}
      <mesh receiveShadow position={[0, 1.4, -5]}>
        <planeGeometry args={[10, 2.8]} />
        {wallMat}
      </mesh>
      {/* South */}
      <mesh receiveShadow position={[0, 1.4, 5]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[10, 2.8]} />
        {wallMat}
      </mesh>
      {/* East */}
      <mesh
        receiveShadow
        position={[5, 1.4, 0]}
        rotation={[0, -Math.PI / 2, 0]}
      >
        <planeGeometry args={[10, 2.8]} />
        {wallMat}
      </mesh>
      {/* West */}
      <mesh receiveShadow position={[-5, 1.4, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[10, 2.8]} />
        {wallMat}
      </mesh>
      {/* Ceiling */}
      <mesh receiveShadow position={[0, 2.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial color="#1c1c1a" roughness={1} />
      </mesh>
    </group>
  );
}

function Couch({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Base */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.5, 0.9]} />
        <meshStandardMaterial color="#7c5a3f" roughness={0.85} />
      </mesh>
      {/* Backrest */}
      <mesh castShadow receiveShadow position={[0, 0.55, -0.35]}>
        <boxGeometry args={[2.2, 0.7, 0.2]} />
        <meshStandardMaterial color="#7c5a3f" roughness={0.85} />
      </mesh>
      {/* Armrests */}
      <mesh castShadow receiveShadow position={[-1.05, 0.3, 0]}>
        <boxGeometry args={[0.2, 0.7, 0.9]} />
        <meshStandardMaterial color="#6b4d36" roughness={0.85} />
      </mesh>
      <mesh castShadow receiveShadow position={[1.05, 0.3, 0]}>
        <boxGeometry args={[0.2, 0.7, 0.9]} />
        <meshStandardMaterial color="#6b4d36" roughness={0.85} />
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
        <meshStandardMaterial color="#2a1a10" roughness={0.7} />
      </mesh>
      {/* Legs */}
      {[
        [-0.45, -0.18, -0.25],
        [0.45, -0.18, -0.25],
        [-0.45, -0.18, 0.25],
        [0.45, -0.18, 0.25],
      ].map((p, i) => (
        <mesh
          key={i}
          castShadow
          position={p as [number, number, number]}
        >
          <boxGeometry args={[0.05, 0.35, 0.05]} />
          <meshStandardMaterial color="#1a0f08" />
        </mesh>
      ))}
      {/* Brass lighter prop sitting on top */}
      <mesh castShadow position={[0.15, 0.06, 0]}>
        <boxGeometry args={[0.06, 0.08, 0.04]} />
        <meshStandardMaterial color="#a0763a" metalness={0.7} roughness={0.4} />
      </mesh>
    </group>
  );
}

function WallClock({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow>
        <cylinderGeometry args={[0.25, 0.25, 0.05, 24]} />
        <meshStandardMaterial color="#d8d2c2" />
      </mesh>
      <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.18, 0.22, 24]} />
        <meshBasicMaterial color="#1a1a1a" />
      </mesh>
      {/* Hour hand — pointing at ~2:47 */}
      <mesh position={[0.06, 0.04, 0.03]} rotation={[0, 0, -Math.PI / 3]}>
        <boxGeometry args={[0.12, 0.012, 0.005]} />
        <meshBasicMaterial color="#1a1a1a" />
      </mesh>
      {/* Minute hand — pointing at ~9 (47 min) */}
      <mesh position={[-0.13, 0, 0.03]} rotation={[0, 0, -Math.PI / 2 - 0.3]}>
        <boxGeometry args={[0.18, 0.012, 0.005]} />
        <meshBasicMaterial color="#1a1a1a" />
      </mesh>
    </group>
  );
}
