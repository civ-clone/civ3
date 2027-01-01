import {
  CostOf,
  FreeAdvanceGame,
} from '@civ-clone/base-science-free-advance/freeAdvance';
import Advance from '@civ-clone/core-science/Advance';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
export type { FreeAdvanceGame } from '@civ-clone/base-science-free-advance/freeAdvance';
/** What an advance costs, before anything else tells. */
export declare const costOf: CostOf;
/** `research`'s player learns `count` advances for nothing: one by chance of those that `among` allows, or their choice. */
export declare const learnFree: (
  game: FreeAdvanceGame,
  research: PlayerResearch,
  count?: number,
  among?: ((advance: typeof Advance) => boolean) | null
) => void;
export default learnFree;
