import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import BuildingEntry from '../../../city-improvement/BuildingEntry';
import { FreeAdvanceGame } from '../../../science/lib/freeAdvance';
/** The advances each of the Wonders in `table` brings its builder at once. */
export declare const getRules: (
  table: BuildingEntry[],
  game: FreeAdvanceGame
) => BuildingComplete[];
export default getRules;
