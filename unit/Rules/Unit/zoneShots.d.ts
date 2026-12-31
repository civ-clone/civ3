import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Unit from '@civ-clone/core-unit/Unit';
/** How often each unit has fired on somebody passing this turn. */
export declare const zoneShots: {
  add: (unit: Unit, game: import('../../lib/battles').BattlesGame) => void;
  forget: (
    unit: Unit,
    { strategyNotes }: import('../../lib/battles').BattlesGame
  ) => void;
  of: (unit: Unit, game: import('../../lib/battles').BattlesGame) => number;
};
/**
 * A unit with a zone of control, or in a Fortress, fires on an enemy that goes from one tile next to it to another: once
 *  a turn, for a hit point, and never the last.
 */
export declare const getRules: (game: Game) => Moved[];
export default getRules;
