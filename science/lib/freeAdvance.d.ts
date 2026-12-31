import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
declare global {
  interface ChoiceMetaDataMap {
    'research.free-advance': typeof Advance;
  }
}
export type FreeAdvanceGame = Pick<
  Game,
  'clients' | 'extension' | 'playerResearch' | 'players' | 'rng'
>;
/** Asks a person for each advance they are owed, one after another, and has them learn it. */
export declare const askForOwed: (
  game: FreeAdvanceGame,
  player: Player
) => Promise<void>;
/**
 * `research`'s player learns `count` advances for nothing: one by chance of those that `among` allows, or their choice.
 *  A computer player takes what it's learning first, and then the dearest it could begin.
 */
export declare const learnFree: (
  game: FreeAdvanceGame,
  research: PlayerResearch,
  count?: number,
  among?: ((advance: typeof Advance) => boolean) | null
) => void;
export default learnFree;
