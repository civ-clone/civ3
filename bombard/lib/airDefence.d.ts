import Action from '@civ-clone/core-unit/Action';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** How many units on a tile shoot at an aircraft over it. */
export declare const FLAK_UNITS = 4;
/** How likely a fighter, or a city's missiles, are to find an aircraft, and one that is hard to see. */
export declare const FOUND: number, STEALTH_FOUND: number;
/** The fighters that have met an aircraft this turn, which each does once. */
export declare const interceptions: {
  add: (
    unit: Unit | import('@civ-clone/core-city/City').City,
    game: import('../../unit/lib/battles').BattlesGame
  ) => void;
  forget: (
    unit: Unit | import('@civ-clone/core-city/City').City,
    { strategyNotes }: import('../../unit/lib/battles').BattlesGame
  ) => void;
  of: (
    unit: Unit | import('@civ-clone/core-city/City').City,
    game: import('../../unit/lib/battles').BattlesGame
  ) => number;
};
/**
 * Meets `aircraft` on its way to bomb `tile`: with the fighters near enough on air superiority, then the guns and the
 *  missiles there. Returns whether it gets to drop anything, which one that had to fight for its life doesn't.
 */
export declare const getsThrough: (
  aircraft: Unit,
  tile: Tile,
  action: Action,
  game: Game
) => boolean;
export default getsThrough;
