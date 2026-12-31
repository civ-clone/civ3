import Action from '@civ-clone/core-unit/Action';
import { Game } from '@civ-clone/core-game';
import MovementCost from '@civ-clone/core-unit/Rules/MovementCost';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';
/** What it costs a land unit to enter `terrain`, or `null` for one the rules don't have. */
export declare const terrainMovementCost: (terrain: Terrain) => number | null;
/** A land unit moves this many tiles along a road for each of its moves. */
export declare const ROAD_SQUARES_PER_MOVE = 3;
/** How long each of a worker's jobs is, before the terrain and the worker's own speed (the rules file's `TFRM`). */
export declare const workerJobs: [
  job: typeof Action,
  length: number,
  improvement: typeof TileImprovement | null
][];
/** A worker's own speed, before its player's government, civilization and advances. */
export declare const WORKER_SPEED = 2;
export declare const INDUSTRIOUS = 1.5;
export declare const WITH_REPLACEABLE_PARTS = 2;
/** One that was captured works half as fast. */
export declare const CAPTURED: number;
/** How fast `unit` works: what a job's length is divided by. */
export declare const workerSpeed: (
  unit: Unit,
  game: Pick<Game, 'extension' | 'playerGovernments' | 'playerResearch'>
) => number;
/** The work a job of `length` is on `terrain`: more where the going is harder. */
export declare const jobWork: (length: number, terrain: Terrain) => number;
/** The turns a job of `length` takes on `terrain` at `speed`. */
export declare const jobTurns: (
  length: number,
  terrain: Terrain,
  speed: number
) => number;
export declare const getRules: (
  game: Pick<
    Game,
    | 'extension'
    | 'playerGovernments'
    | 'playerResearch'
    | 'terrainFeatures'
    | 'tileImprovements'
    | 'transports'
  >
) => MovementCost[];
export default getRules;
