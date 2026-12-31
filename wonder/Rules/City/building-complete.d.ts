import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import BuildingEntry from '../../../city-improvement/BuildingEntry';
import { Game } from '@civ-clone/core-game';
/** The advances each of the Wonders in `table` brings its builder at once. */
export declare const getRules: (
  table: BuildingEntry[],
  game: Pick<Game, 'playerResearch'>
) => BuildingComplete[];
export default getRules;
