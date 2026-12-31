import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
/** How often each unit has fired in defence of its tile this turn. */
export declare const freeShots: {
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
 * Before a battle, one of those with guns on `defender`'s tile, besides it, fires on `attacker`: once a turn each, and
 *  never at the last hit point. Returns how many hit points it takes.
 */
export declare const freeShot: (
  attacker: Unit,
  defender: Unit,
  game: Game
) => number;
export default freeShot;
