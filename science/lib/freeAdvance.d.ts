import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
/**
 * `research`'s player learns `count` advances for nothing, there and then: what they are learning first, then the dearest
 *  they could begin, or one by chance of those that `among` allows.
 */
export declare const learnFree: (
  research: PlayerResearch,
  count?: number,
  {
    rng,
    among,
  }?: Partial<Pick<Game, 'rng'>> & {
    among?: (advance: typeof Advance) => boolean;
  }
) => void;
export default learnFree;
