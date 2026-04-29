import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { Group, Object3D, SpotLight, Vector3 } from "three";
import { useAIStore } from "../state/aiStore";
import { useGameStore } from "../state/gameStore";
import { LighterModel } from "./LighterModel";

/**
 * The lighter — a single SpotLight that follows the camera each frame.
 * The ONLY shadow caster in the project.
 *
 * Implementation:
 *   - The group is moved each frame to match the camera position + a small
 *     offset rotated into camera-local space (down + right + forward).
 *   - The spotlight's `target` is parked a few units in front of the camera
 *     so it points where the player looks.
 *
 * Flicker = base breathing noise + tension-driven chaos (from useAIStore).
 */
export function Lighter() {
  const { camera, scene } = useThree();
  const groupRef = useRef<Group>(null);
  const lightRef = useRef<SpotLight>(null);
  const targetRef = useRef<Object3D>(new Object3D());
  const phaseRef = useRef(0);
  const currentIntensity = useRef(0);
  const [flameVisible, setFlameVisible] = useState(true);

  // Local offset from the camera: down + right + further forward
  // (held in the player's right hand, slightly below eye-line, far enough
  // away that the model doesn't dominate the view)
  const offset = useRef(new Vector3(0.34, -0.36, -0.65));
  const tmpPos = useRef(new Vector3());

  useEffect(() => {
    // Park the target object in the scene so Three can resolve its world matrix
    scene.add(targetRef.current);
    if (lightRef.current) {
      lightRef.current.target = targetRef.current;
    }
    return () => {
      scene.remove(targetRef.current);
    };
  }, [scene]);

  useFrame((_, dt) => {
    if (!groupRef.current || !lightRef.current) return;
    phaseRef.current += dt;

    // 1. Position the lighter group at camera + rotated offset
    tmpPos.current.copy(offset.current).applyQuaternion(camera.quaternion);
    groupRef.current.position.copy(camera.position).add(tmpPos.current);
    groupRef.current.quaternion.copy(camera.quaternion);

    // 2. Park the spotlight target ~6 units in front of the camera
    targetRef.current.position
      .set(0, 0, -6)
      .applyQuaternion(camera.quaternion)
      .add(camera.position);

    // 3. Flicker — base breathing + tension chaos
    const tension = useAIStore.getState().tension;
    const lighterOn = useGameStore.getState().lighterOn;
    const baseNoise =
      Math.sin(phaseRef.current * 7.3) * 0.06 +
      Math.sin(phaseRef.current * 13.1) * 0.04;
    const tensionNoise =
      tension *
      (Math.sin(phaseRef.current * 23.7) * 0.45 +
        Math.sin(phaseRef.current * 41.2) * 0.3);

    const baseIntensity = 13.5;
    const targetIntensity = lighterOn
      ? Math.max(0.6, baseIntensity + baseNoise + tensionNoise * baseIntensity)
      : 0;

    // Smooth fade between on/off (~150ms)
    const fadeRate = 8;
    currentIntensity.current +=
      (targetIntensity - currentIntensity.current) * Math.min(1, dt * fadeRate);
    lightRef.current.intensity = currentIntensity.current;

    // Toggle flame mesh visibility based on smoothed intensity
    const shouldShowFlame = currentIntensity.current > 0.05;
    if (shouldShowFlame !== flameVisible) {
      setFlameVisible(shouldShowFlame);
    }
  });

  return (
    <group ref={groupRef}>
      {/* The 3D lighter model — body, lid, wick, flame */}
      <group scale={0.85}>
        <LighterModel flameVisible={flameVisible} />
      </group>
      <spotLight
        ref={lightRef}
        position={[0, 0, 0]}
        angle={Math.PI / 3.0}
        penumbra={0.5}
        intensity={9.45}
        distance={10.5}
        decay={1.3}
        color="#ffb070"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
    </group>
  );
}
