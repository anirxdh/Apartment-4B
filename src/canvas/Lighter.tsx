import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { SpotLight, Group } from "three";
import { useAIStore } from "../state/aiStore";

/**
 * The lighter — a single SpotLight parented to the camera via a small offset.
 * The ONLY shadow caster in the project.
 *
 * Flicker = perlin-ish noise modulated by `tension` from useAIStore.
 * tension 0 = stable warm flame; tension 1 = violent flicker.
 */
export function Lighter() {
  const groupRef = useRef<Group>(null);
  const lightRef = useRef<SpotLight>(null);
  const phaseRef = useRef(0);

  useFrame((_, dt) => {
    if (!lightRef.current) return;
    phaseRef.current += dt;
    const tension = useAIStore.getState().tension;

    // Base flicker — small breathing motion
    const baseNoise = Math.sin(phaseRef.current * 7.3) * 0.05
                    + Math.sin(phaseRef.current * 13.1) * 0.03;
    // Tension flicker — larger, more chaotic
    const tensionNoise = tension * (Math.sin(phaseRef.current * 23.7) * 0.4
                                   + Math.sin(phaseRef.current * 41.2) * 0.25);

    const baseIntensity = 8.0;
    const intensity = Math.max(
      0.5,
      baseIntensity + baseNoise + tensionNoise * baseIntensity,
    );
    lightRef.current.intensity = intensity;
  });

  return (
    <group ref={groupRef} position={[0.25, -0.15, -0.4]}>
      {/* Subtle "hand" — just a little amber sphere as a placeholder */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.02, 8, 8]} />
        <meshBasicMaterial color="#ff8a3a" />
      </mesh>
      <spotLight
        ref={lightRef}
        position={[0, 0, 0]}
        angle={Math.PI / 4}
        penumbra={0.6}
        intensity={8}
        distance={9}
        decay={1.6}
        color="#ffb070"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
    </group>
  );
}
