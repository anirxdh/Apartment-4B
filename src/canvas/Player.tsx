import { useFrame, useThree } from "@react-three/fiber";
import { PointerLockControls } from "@react-three/drei";
import { useEffect, useRef } from "react";
import { Vector3 } from "three";
import { useGameStore } from "../state/gameStore";
import { usePuzzleStore, type PuzzleId, type TapeId } from "../state/puzzleStore";
import { Lighter } from "./Lighter";
import { resolveCollision, SCENE_CONFIG } from "../world/obstacles";
import { TAPES } from "../world/tapes";
import { playTape, playTapePickupFeedback } from "../audio/playTape";
import { useFeedbackStore } from "../state/feedbackStore";

const WALK_SPEED = 2.4;
const SWAY_AMP_BASE = 0.018;
const DRUNK_SWAY_AMP = 0.06;
const DRUNK_DURATION_S = 14;

const keys = {
  forward: false,
  back: false,
  left: false,
  right: false,
};

function bindKeys(
  paused: () => boolean,
  toggleLighter: () => void,
  pressInteract: () => void,
) {
  const onDown = (e: KeyboardEvent) => {
    if (paused()) return;
    if (e.code === "KeyW" || e.code === "ArrowUp") keys.forward = true;
    if (e.code === "KeyS" || e.code === "ArrowDown") keys.back = true;
    if (e.code === "KeyA" || e.code === "ArrowLeft") keys.left = true;
    if (e.code === "KeyD" || e.code === "ArrowRight") keys.right = true;
    if (e.code === "KeyF") toggleLighter();
    if (e.code === "KeyE") pressInteract();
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
  const lastMovingRef = useRef(false);
  const lastPromptRef = useRef<string | null>(null);

  const started = useGameStore((s) => s.started);
  const loopCount = useGameStore((s) => s.loopCount);
  const scene = useGameStore((s) => s.scene);
  const toggleLighter = useGameStore((s) => s.toggleLighter);

  // Press E → fire active interaction (scene / tape / puzzle / ending)
  const pressInteract = () => {
    const s = useGameStore.getState();
    if (!s.activeInteraction || s.transitioning) return;
    const { kind, payload } = s.activeInteraction;
    if (kind === "scene") {
      s.transitionTo(payload as "apt3b" | "stairs" | "apt4b");
    } else if (kind === "tape") {
      const tape = TAPES[payload as TapeId];
      if (!tape) return;
      const puzzle = usePuzzleStore.getState();
      if (puzzle.collectedTapes.has(tape.id)) return;
      playTapePickupFeedback();
      playTape(tape.audioUrl, tape.transcript, tape.followUp);
      puzzle.collectTape(tape.id);
      s.setActiveInteraction(null);
    } else if (kind === "puzzle") {
      s.openPuzzleModal(payload);
      s.setActiveInteraction(null);
    } else if (kind === "key") {
      // Pick up the front-door key from Margaret's body location.
      playTapePickupFeedback();
      useFeedbackStore.getState().showToast("Key acquired", 2500);
      usePuzzleStore.getState().collectKey();
      s.setActiveInteraction(null);
    } else if (kind === "ending") {
      s.triggerEnding();
    }
  };

  // Bind keyboard once
  useEffect(() => {
    return bindKeys(
      () => useGameStore.getState().paused,
      toggleLighter,
      pressInteract,
    );
  }, [toggleLighter]);

  // Reset camera position + orientation EVERY time the game starts, loops, OR scene changes
  useEffect(() => {
    if (!started) return;
    const cfg = SCENE_CONFIG[scene];
    camera.rotation.order = "YXZ";
    camera.rotation.set(0, cfg.spawn.yaw, 0, "YXZ");
    camera.position.set(...cfg.spawn.position);
    baseY.current = cfg.spawn.position[1];
    camera.up.set(0, 1, 0);
    wakeTimeRef.current = 0;
    useGameStore.getState().setActiveInteraction(null);
  }, [started, loopCount, scene, camera]);

  useFrame((_, dt) => {
    const state = useGameStore.getState();
    if (state.paused) return;
    wakeTimeRef.current += dt;
    phaseRef.current += dt;

    // Forward / right vectors derived from camera's YAW only (no pitch leak)
    const yaw = camera.rotation.y;
    fwdVec.current.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    rightVec.current.set(Math.cos(yaw), 0, -Math.sin(yaw));

    dirVec.current.set(0, 0, 0);
    if (keys.forward) dirVec.current.add(fwdVec.current);
    if (keys.back) dirVec.current.sub(fwdVec.current);
    if (keys.right) dirVec.current.add(rightVec.current);
    if (keys.left) dirVec.current.sub(rightVec.current);

    const isMoving = dirVec.current.lengthSq() > 0;
    if (isMoving && !state.transitioning) {
      dirVec.current.normalize().multiplyScalar(WALK_SPEED * dt);
      const targetX = camera.position.x + dirVec.current.x;
      const targetZ = camera.position.z + dirVec.current.z;
      const cfg = SCENE_CONFIG[state.scene];
      // Filter out conditional obstacles. Margaret's body collision is
      // removed once she disappears so the player can reach the key.
      const bodyVisible = usePuzzleStore.getState().bodyVisible;
      const liveObstacles = bodyVisible
        ? cfg.obstacles
        : cfg.obstacles.filter((o) => o.id !== "margaret-body");
      const resolved = resolveCollision(
        targetX,
        targetZ,
        cfg.bounds,
        liveObstacles,
      );
      camera.position.x = resolved.x;
      camera.position.z = resolved.z;
    }

    if (isMoving !== lastMovingRef.current) {
      lastMovingRef.current = isMoving;
      state.setMoving(isMoving);
    }

    // Headbob — Y-axis only
    const drunkFactor = Math.max(
      0,
      1 - wakeTimeRef.current / DRUNK_DURATION_S,
    );
    const sway = SWAY_AMP_BASE + DRUNK_SWAY_AMP * drunkFactor;
    const movingBob = isMoving ? Math.sin(phaseRef.current * 6) * SWAY_AMP_BASE : 0;
    const drunkBob = Math.sin(phaseRef.current * 1.4) * sway * drunkFactor;
    camera.position.y = baseY.current + movingBob + drunkBob;
    camera.rotation.z = 0;

    // Check interaction triggers in current scene (skip already-collected tapes,
    // already-solved puzzles, and ending trigger when no key)
    const cfg = SCENE_CONFIG[state.scene];
    const puzzle = usePuzzleStore.getState();
    const collectedTapes = puzzle.collectedTapes;
    let bestTrigger: (typeof cfg.triggers)[number] | null = null;
    let bestDist = Infinity;
    for (const trig of cfg.triggers) {
      // Generic gates available to any trigger kind
      if (trig.requiredTape && !puzzle.collectedTapes.has(trig.requiredTape)) continue;
      if (trig.requiredPuzzle && !puzzle.solvedPuzzles.has(trig.requiredPuzzle)) continue;

      if (trig.kind === "tape") {
        const tapeId = trig.payload as TapeId;
        if (collectedTapes.has(tapeId)) continue;
        const reqPuzzle = TAPES[tapeId]?.requiredPuzzle;
        if (reqPuzzle && !puzzle.solvedPuzzles.has(reqPuzzle)) continue;
        const reqTape = TAPES[tapeId]?.requiredTape;
        if (reqTape && !puzzle.collectedTapes.has(reqTape)) continue;
      }
      if (trig.kind === "puzzle" && puzzle.solvedPuzzles.has(trig.payload as PuzzleId)) {
        continue;
      }
      if (trig.kind === "ending" && !puzzle.hasFrontDoorKey) {
        continue;
      }
      if (trig.kind === "key" && puzzle.hasFrontDoorKey) {
        continue; // already collected
      }
      const dx = camera.position.x - trig.position[0];
      const dz = camera.position.z - trig.position[2];
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < trig.radius && dist < bestDist) {
        bestDist = dist;
        bestTrigger = trig;
      }
    }
    const newPrompt = bestTrigger?.prompt ?? null;
    if (newPrompt !== lastPromptRef.current) {
      lastPromptRef.current = newPrompt;
      state.setActiveInteraction(
        bestTrigger
          ? { kind: bestTrigger.kind, prompt: bestTrigger.prompt, payload: bestTrigger.payload }
          : null,
      );
    }
  });

  return (
    <>
      <PointerLockControlsWithRelease />
      <Lighter />
    </>
  );
}

/**
 * PointerLockControls wrapper that auto-releases the lock the moment a
 * puzzle modal opens, so the player can use the mouse to drag/click on
 * the modal directly — no need to hit ESC first. Re-locking is left to
 * the next user click (browser policy requires a gesture for that).
 */
function PointerLockControlsWithRelease() {
  const ref = useRef<unknown>(null);
  const openPuzzle = useGameStore((s) => s.openPuzzle);

  useEffect(() => {
    if (openPuzzle) {
      try {
        const c = ref.current as { unlock?: () => void } | null;
        c?.unlock?.();
      } catch {
        /* noop */
      }
    }
  }, [openPuzzle]);

  return (
    <PointerLockControls
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref={ref as any}
      pointerSpeed={0.4}
      minPolarAngle={Math.PI * 0.2}
      maxPolarAngle={Math.PI * 0.8}
    />
  );
}
