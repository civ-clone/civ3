import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Unit from '@civ-clone/core-unit/Unit';
/** How often each unit, and each city's guns, have fired on somebody passing this turn. */
export declare const zoneShots: {
  add: (
    unit: Unit | City,
    game: import('../../lib/battles').BattlesGame
  ) => void;
  forget: (
    unit: Unit | City,
    { strategyNotes }: import('../../lib/battles').BattlesGame
  ) => void;
  of: (
    unit: Unit | City,
    game: import('../../lib/battles').BattlesGame
  ) => number;
};
/**
 * A unit with a zone of control, or in a Fortress, fires on an enemy that goes from one tile next to it to another: once
 *  a turn, for a hit point, and never the last. A city with a Coastal Fortress does the same to ships.
 */
export declare const getRules: (game: Game) => Moved[];
export default getRules;
