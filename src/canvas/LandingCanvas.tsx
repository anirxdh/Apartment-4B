import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Group, MathUtils, Object3D, SpotLight, Vector3 } from "three";
import { Apt3B } from "./scenes/Apt3B";
import { LighterModel } from "./LighterModel";

/**
 * Minimal 3D backdrop for the start screen. Renders the apartment in
 * "dim" mode (ambient/moonlight at near-zero) so the only thing reading
 * is the lighter cone. Mouse position rotates the camera within a small
 * cone — no pointer lock so the user can still click the hold-to-enter
 * button. F doesn't toggle the lighter because Player isn't mounted yet.
 */
export function LandingCanvas() {
  return (
    <Canvas
      shadows
      camera={{ fov: 70, near: 0.1, far: 60, position: [0, 1.6, 1.5] }}
      gl={{ antialias: false, powerPreference: "high-performance" }}
    >
      <fog attach="fog" args={["#000000", 2, 14]} />
      <Apt3B dim />
      <MouseLookCamera />
      <LandingLighter />
    </Canvas>
  );
}

/**
 * No-pointer-lock camera control. Mouse position over the viewport
 * rotates the camera within ±yawRange / ±pitchRange. Smoothed with a
 * lerp so it feels like a slow head turn rather than a 1:1 snap.
 */
function MouseLookCamera() {
  const { camera } = useThree();
  const targetYaw = useRef(0);
  const targetPitch = useRef(0);
  const yawRange = 0.8;   // ~46° each way
  const pitchRange = 0.25; // ~14° each way
  // Match the in-game spawn: yaw 0 → camera faces -Z toward the couch,
  // so the landing reads as the same wake-up framing as the prologue.
  const baseYaw = 0;

  useEffect(() => {
    camera.rotation.order = "YXZ";
    camera.rotation.y = baseYaw;
    camera.rotation.x = 0;
    camera.rotation.z = 0;
  }, [camera]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetYaw.current = nx * yawRange;
      targetPitch.current = -ny * pitchRange;
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useFrame((_, dt) => {
    const k = Math.min(1, dt * 3.0);
    camera.rotation.order = "YXZ";
    camera.rotation.y = MathUtils.lerp(
      camera.rotation.y,
      baseYaw + targetYaw.current,
      k,
    );
    camera.rotation.x = MathUtils.lerp(
      camera.rotation.x,
      targetPitch.current,
      k,
    );
    camera.rotation.z = 0;
  });

  return null;
}

/**
 * Stripped-down lighter for the landing page — same model + spotlight as
 * the gameplay one but smaller, always-on, no AI tension input, no game
 * store coupling. Held just below frame in front of the camera.
 */
function LandingLighter() {
  const { camera, scene } = useThree();
  const groupRef = useRef<Group>(null);
  const lightRef = useRef<SpotLight>(null);
  const targetRef = useRef<Object3D>(new Object3D());
  const phaseRef = useRef(0);
  const offset = useRef(new Vector3(0.22, -0.28, -0.5));
  const tmpPos = useRef(new Vector3());

  useEffect(() => {
    scene.add(targetRef.current);
    if (lightRef.current) lightRef.current.target = targetRef.current;
    return () => {
      scene.remove(targetRef.current);
    };
  }, [scene]);

  useFrame((_, dt) => {
    if (!groupRef.current || !lightRef.current) return;
    phaseRef.current += dt;

    tmpPos.current.copy(offset.current).applyQuaternion(camera.quaternion);
    groupRef.current.position.copy(camera.position).add(tmpPos.current);
    groupRef.current.quaternion.copy(camera.quaternion);

    targetRef.current.position
      .set(0, 0, -6)
      .applyQuaternion(camera.quaternion)
      .add(camera.position);

    const noise =
      Math.sin(phaseRef.current * 7.3) * 0.06 +
      Math.sin(phaseRef.current * 13.1) * 0.04;
    lightRef.current.intensity = 13.0 + noise * 13.0;
  });

  return (
    <group ref={groupRef}>
      <group scale={0.55}>
        <LighterModel flameVisible />
      </group>
      <spotLight
        ref={lightRef}
        position={[0, 0, 0]}
        angle={Math.PI / 3.0}
        penumbra={0.5}
        intensity={13}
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
