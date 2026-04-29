/**
 * Per-scene physics + spawn + interaction trigger config.
 *
 * Coordinates are world-space. The Player reads SCENE_CONFIG[currentScene]
 * each frame to know what to collide against and what triggers exist.
 */
import type { SceneId } from "../state/gameStore";
import type { PuzzleId, TapeId } from "../state/puzzleStore";

export interface AABB {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** Optional id used to filter out conditional obstacles (e.g. body that
   *  disappears partway through the game). */
  id?: string;
}

export type TriggerKind = "scene" | "tape" | "puzzle" | "ending" | "key";

export interface Trigger {
  kind: TriggerKind;
  position: [number, number, number];
  radius: number;
  prompt: string;
  /** SceneId for kind="scene", TapeId for kind="tape", PuzzleId otherwise. */
  payload: string;
  /** Trigger only activates after this tape is collected. */
  requiredTape?: TapeId;
  /** Trigger only activates after this puzzle is solved. */
  requiredPuzzle?: PuzzleId;
}

export interface SpawnConfig {
  position: [number, number, number];
  /** Yaw in radians: 0 = looking down -Z. */
  yaw: number;
}

export interface SceneConfig {
  bounds: AABB;
  obstacles: AABB[];
  spawn: SpawnConfig;
  triggers: Trigger[];
}

export const PLAYER_RADIUS = 0.32;

/* ============================================================ */
/* Apartment 4A (the player's apartment — wake scene)           */
/* ============================================================ */

const APT_4A_BOUNDS: AABB = {
  minX: -4.7,
  maxX: 4.7,
  minZ: -4.7,
  maxZ: 4.7,
};

const APT_4A_OBSTACLES: AABB[] = [
  box(0, -2, 2.2, 0.95),     // couch
  box(0, -0.6, 1.0, 0.6),    // coffee table
  box(3.2, -3, 0.55, 0.55),  // end table
  box(0, 3.2, 1.6, 0.4),     // TV stand
  box(-4.5, -3, 0.4, 1.2),   // bookshelf
  box(4.4, 2.5, 0.5, 0.5),   // houseplant
  box(-3, 1.2, 1.4, 0.9),    // dining table
  box(-3, 1.9, 0.45, 0.45),  // dining chair
  box(-4.6, -1, 0.6, 2),     // kitchen counter
];

/* ============================================================ */
/* Stairs / upper landing (the connector)                       */
/* ============================================================ */

const STAIRS_BOUNDS: AABB = {
  minX: -1.4,
  maxX: 1.4,
  minZ: -4.7,
  maxZ: 4.7,
};

const STAIRS_OBSTACLES: AABB[] = [
  // Railing on the right side suggesting stairs going down behind player
  box(1.2, 3.5, 0.1, 1.5),
];

/* ============================================================ */
/* Apartment 4B (Margaret's apartment — kitchen scene)          */
/* ============================================================ */

// Extended layout — kitchen (x: -5..5, z: -5..5) + bedroom alcove
// connected via doorway in east wall around z=2..3.5 (x: 5..9, z: -2..5)
const APT_4B_BOUNDS: AABB = {
  minX: -4.7,
  maxX: 8.7,
  minZ: -4.7,
  maxZ: 4.7,
};

const APT_4B_OBSTACLES: AABB[] = [
  // Kitchen island
  box(0, -1, 2.4, 1.0),
  // Counter along west wall
  box(-4.5, 0, 0.6, 4),
  // Counter along north wall
  box(0, -4.5, 4, 0.6),
  // Refrigerator (north-east corner)
  box(3.5, -4.3, 1.0, 0.8),
  // Dining table
  box(2.5, 2, 1.4, 0.9),
  // Margaret's body — center of kitchen. Removed dynamically once she
  // disappears (after tape-4) so the player can walk to the key spawn.
  withId(box(-1.2, -1.8, 0.6, 1.4), "margaret-body"),
  // Closet (east wall, original kitchen side) — 0.55 wide along X, 1.4 along Z
  box(4.5, -2, 0.55, 1.4),
  // East wall partition between kitchen and bedroom — broken by doorway
  // We build it as two segments leaving a gap at z=-3..-4.4 for the bedroom doorway
  box(5, -1, 0.15, 7.4), // top portion of partition (z = -4.7 to z = 2.7)... actually split:
];

// Replace last entry with two segments forming the partition with a doorway gap.
APT_4B_OBSTACLES.pop();
// North segment of partition: z = -4.7 to z = 2.0 (long stretch covering closet area)
APT_4B_OBSTACLES.push(box(5, -1.35, 0.15, 6.7));
// South segment: z = 3.5 to z = 4.7 (short stub south of new doorway)
APT_4B_OBSTACLES.push(box(5, 4.1, 0.15, 1.2));
// Bedroom furniture
APT_4B_OBSTACLES.push(box(7.5, -3.8, 2.0, 1.4)); // bed
APT_4B_OBSTACLES.push(box(6.0, -3.8, 0.5, 0.5)); // nightstand
APT_4B_OBSTACLES.push(box(8.5, 0.5, 0.6, 1.4)); // tall dresser/wardrobe (east wall)
APT_4B_OBSTACLES.push(box(6.5, -1.0, 0.5, 0.8)); // rocking chair (mid-bedroom, clear of doorway)
APT_4B_OBSTACLES.push(box(7.5, -2.4, 0.6, 0.4)); // wooden chest (foot of bed)

/* ============================================================ */
/* SCENE CONFIG MAP                                              */
/* ============================================================ */

export const SCENE_CONFIG: Record<SceneId, SceneConfig> = {
  apt3b: {
    bounds: APT_4A_BOUNDS,
    obstacles: APT_4A_OBSTACLES,
    spawn: { position: [0, 1.6, 1.5], yaw: 0 },
    triggers: [
      {
        kind: "scene",
        position: [-4.5, 1.0, 3.2],
        radius: 1.4,
        prompt: "[E] Leave Apartment",
        payload: "stairs",
      },
    ],
  },
  stairs: {
    bounds: STAIRS_BOUNDS,
    obstacles: STAIRS_OBSTACLES,
    // Spawn at the south end facing north (-Z) toward the 4B door
    spawn: { position: [0, 1.6, 4], yaw: 0 },
    triggers: [
      {
        kind: "scene",
        position: [0, 1.0, -4.3],
        radius: 1.4,
        prompt: "[E] Open Apartment 4B",
        payload: "apt4b",
      },
    ],
  },
  apt4b: {
    bounds: APT_4B_BOUNDS,
    obstacles: APT_4B_OBSTACLES,
    // Spawn just inside the door (south end) facing north toward Margaret's body
    spawn: { position: [0, 1.6, 4], yaw: 0 },
    triggers: [
      { kind: "tape", position: [1.5, 1.0, -4.4],   radius: 1.0, prompt: "[E] Pick up tape", payload: "tape-1" },
      // Tape 2 — appears inside the medicine cabinet after unlocking it
      { kind: "tape", position: [-4.5, 1.4, 1.0],   radius: 1.0, prompt: "[E] Take tape from cabinet", payload: "tape-2" },
      // Tape 3 — on the closet floor, east wall, visible once closet is unlocked
      { kind: "tape", position: [4.4, 0.4, -2.0],   radius: 1.4, prompt: "[E] Take tape from closet", payload: "tape-3" },
      // Tape 4 — inside the wooden chest in the bedroom (after chest unlock)
      { kind: "tape", position: [7.5, 0.32, -2.4], radius: 1.0, prompt: "[E] Take tape from chest", payload: "tape-4" },
      // Tape 5 — inside the fridge on the lower shelf (revealed when the
      // color-matcher solves and the fridge door swings open).
      { kind: "tape", position: [3.5, 0.5, -3.9],   radius: 1.2, prompt: "[E] Take tape from fridge", payload: "tape-5" },
      // Puzzle: medicine cabinet on west wall — only after tape-1 collected
      { kind: "puzzle", position: [-4.3, 1.4, 1.0], radius: 1.2, prompt: "[E] Open medicine cabinet", payload: "medicine-cabinet", requiredTape: "tape-1" },
      // Puzzle: closet on east wall — only after tape-2 collected
      { kind: "puzzle", position: [4.3, 1.0, -2.0], radius: 1.4, prompt: "[E] Open closet", payload: "closet", requiredTape: "tape-2" },
      // Puzzle: wooden chest at the foot of the bedroom bed — only after tape-3 collected
      { kind: "puzzle", position: [7.5, 0.32, -2.4], radius: 1.4, prompt: "[E] Open the chest", payload: "chest", requiredTape: "tape-3" },
      // Puzzle: color-matcher panel — only after tape-4 collected
      { kind: "puzzle", position: [-2.0, 1.4, 4.85], radius: 1.2, prompt: "[E] Examine color panel", payload: "color-matcher", requiredTape: "tape-4" },
      // Key — spawns at Margaret's body location once tape-5 is collected.
      // Player must physically pick it up before the front door becomes usable.
      { kind: "key", position: [-1.2, 0.5, -1.8], radius: 1.4, prompt: "[E] Pick up key", payload: "front-door-key", requiredTape: "tape-5" },
      // Front door — only fires once the key is in the player's possession.
      { kind: "ending", position: [0, 1.0, 4.4], radius: 1.4, prompt: "[E] Insert key. Open front door.", payload: "front-door" },
    ],
  },
};

/* ============================================================ */
/* Helpers                                                       */
/* ============================================================ */

function box(cx: number, cz: number, w: number, d: number): AABB {
  const margin = 0.08;
  return {
    minX: cx - w / 2 - margin,
    maxX: cx + w / 2 + margin,
    minZ: cz - d / 2 - margin,
    maxZ: cz + d / 2 + margin,
  };
}

function withId(aabb: AABB, id: string): AABB {
  return { ...aabb, id };
}

/**
 * Resolve player movement against bounds + obstacles.
 * Returns clamped XZ position. Doesn't touch Y.
 */
export function resolveCollision(
  newX: number,
  newZ: number,
  bounds: AABB,
  obstacles: AABB[],
  radius = PLAYER_RADIUS,
): { x: number; z: number } {
  let x = Math.max(bounds.minX + radius, Math.min(bounds.maxX - radius, newX));
  let z = Math.max(bounds.minZ + radius, Math.min(bounds.maxZ - radius, newZ));

  for (const o of obstacles) {
    const insideX = x > o.minX - radius && x < o.maxX + radius;
    const insideZ = z > o.minZ - radius && z < o.maxZ + radius;
    if (!insideX || !insideZ) continue;

    const pushLeft = x - (o.minX - radius);
    const pushRight = (o.maxX + radius) - x;
    const pushBack = z - (o.minZ - radius);
    const pushFront = (o.maxZ + radius) - z;

    const min = Math.min(pushLeft, pushRight, pushBack, pushFront);
    if (min === pushLeft) x = o.minX - radius;
    else if (min === pushRight) x = o.maxX + radius;
    else if (min === pushBack) z = o.minZ - radius;
    else z = o.maxZ + radius;
  }

  return { x, z };
}
