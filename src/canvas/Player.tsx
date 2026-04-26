import { useFrame, useThree } from "@react-three/fiber";
import { PointerLockControls } from "@react-three/drei";
import { useEffect, useRef } from "react";
import { Vector3 } from "three";
import { useGameStore } from "../state/gameStore";
import { Lighter } from "./Lighter";

const WALK_SPEED = 2.4;
const SWAY_AMP_BASE = 0.025;
const DRUNK_SWAY_AMP = 0.09;
const DRUNK_DURATION_S = 18;

const keys = {
  forward: false,
  back: false,
  left: false,
  right: false,
};

function bindKeys(paused: () => boolean) {
  const onDown = (e: KeyboardEvent) => {
    if (paused()) return;
    if (e.code === "KeyW" || e.code === "ArrowUp") keys.forward = true;
    if (e.code === "KeyS" || e.code === "ArrowDown") keys.back = true;
    if (e.code === "KeyA" || e.code === "ArrowLeft") keys.left = true;
    if (e.code === "KeyD" || e.code === "ArrowRight") keys.right = true;
  };
  const onUp = (e: KeyboardEvent) => {
    if (e.code === "KeyW" || e.code === "ArrowUp") keys.forward = false;
    if (e.code === "KeyS" || e.code === "ArrowDown") keys.back = false;
    if (e.code === "KeyA" || e.code === "ArrowLeft") keys.left = false;
    if (e.code === "KeyD" || e.code === "ArrowRight") keys.right = false;
  };
  window.addEventListener("keydown", onDown);
  window.addEventListener("keyup", onUp);
  return () => {
    window.removeEventListener("keydown", onDown);
    window.removeEventListener("keyup", onUp);
  };
}

export function Player() {
  const { camera } = useThree();
  const wakeTimeRef = useRef(0);
  const phaseRef = useRef(0);
  const baseY = useRef(1.6);
  const dirVec = useRef(new Vector3());
  const fwdVec = useRef(new Vector3());
  const rightVec = useRef(new Vector3());

  useEffect(() => {
    return bindKeys(() => useGameStore.getState().paused);
  }, []);

  useEffect(() => {
    camera.position.set(0, baseY.current, 1.5);
    camera.lookAt(0, baseY.current, 0);
  }, [camera]);

  useFrame((_, dt) => {
    if (useGameStore.getState().paused) return;
    wakeTimeRef.current += dt;
    phaseRef.current += dt;

    // Movement
    fwdVec.current
      .set(0, 0, -1)
      .applyQuaternion(camera.quaternion)
      .setY(0)
      .normalize();
    rightVec.current
      .set(1, 0, 0)
      .applyQuaternion(camera.quaternion)
      .setY(0)
      .normalize();

    dirVec.current.set(0, 0, 0);
    if (keys.forward) dirVec.current.add(fwdVec.current);
    if (keys.back) dirVec.current.sub(fwdVec.current);
    if (keys.right) dirVec.current.add(rightVec.current);
    if (keys.left) dirVec.current.sub(rightVec.current);
    if (dirVec.current.lengthSq() > 0) {
      dirVec.current.normalize().multiplyScalar(WALK_SPEED * dt);
      camera.position.add(dirVec.current);
    }

    // Headbob + drunk-sway (decays over DRUNK_DURATION_S)
    const drunkFactor = Math.max(
      0,
      1 - wakeTimeRef.current / DRUNK_DURATION_S,
    );
    const sway = SWAY_AMP_BASE + DRUNK_SWAY_AMP * drunkFactor;
    const moving =
      keys.forward || keys.back || keys.left || keys.right || drunkFactor > 0.05;
    const bobY = moving ? Math.sin(phaseRef.current * 4.5) * sway * 0.5 : 0;
    const bobX = drunkFactor > 0
      ? Math.sin(phaseRef.current * 1.2) * drunkFactor * 0.04
      : 0;

    camera.position.y = baseY.current + bobY;
    // Subtle yaw drift while drunk
    if (drunkFactor > 0) {
      camera.rotation.z = bobX;
    } else {
      camera.rotation.z = 0;
    }
  });

  return (
    <>
      <PointerLockControls />
      <Lighter />
    </>
  );
}
