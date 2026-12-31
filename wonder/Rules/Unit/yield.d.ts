import BuildingEntry from '../../../city-improvement/BuildingEntry';
import { Game } from '@civ-clone/core-game';
import { Yield as UnitYield } from '@civ-clone/core-unit/Rules/Yield';
/** The moves each of the Wonders in `table` adds to its player's ships. */
export declare const getRules: (
  table: BuildingEntry[],
  game: Pick<Game, 'cityImprovements' | 'playerResearch'>
) => UnitYield[];
export default getRules;
