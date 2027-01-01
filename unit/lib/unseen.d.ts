import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UnitAction from '@civ-clone/core-unit/Action';
/** Whether `player` has run into `vessel` on `tile`: it's known to them until it moves from there. */
export declare const hasFound: (
  vessel: Unit,
  player: Player,
  tile: Tile,
  game: Pick<Game, 'strategyNotes'>
) => boolean;
/** Nobody need remember where `vessel` was. */
export declare const forgetFound: (
  vessel: Unit,
  { strategyNotes }: Pick<Game, 'strategyNotes'>
) => void;
/** The submarines on `tile` that `player` hasn't found. */
export declare const unseenOn: (
  tile: Tile,
  player: Player,
  game: Game
) => Unit[];
/**
 * `move`, offered as if nobody were where it goes, as far as its unit's player knows. Whoever turns out to be there stops
 *  it: the unit stays where it is, out of what the step costs, and has found them, at war or at peace, until they move. What
 *  it does about that is for its next order. (In the original the two fight at once, which starts wars nobody meant.)
 */
export declare const feelingItsWay: <T extends UnitAction>(
  move: T,
  game: Game
) => T;
