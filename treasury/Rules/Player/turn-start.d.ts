import { UnitUpkeepGame } from '../../lib/unitUpkeep';
import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** The name the treasury's reports have what the units cost under. */
export declare const UNIT_UPKEEP = 'unit-upkeep';
/** After the cities' gold is in (the trade rates' `TurnStart` is `High`), a player pays for the units they keep. */
export declare const getRules: (
  game: UnitUpkeepGame &
    Pick<
      Game,
      | 'cityImprovements'
      | 'engine'
      | 'playerResearch'
      | 'playerTreasuries'
      | 'turn'
      | 'units'
    >
) => TurnStart[];
export default getRules;
