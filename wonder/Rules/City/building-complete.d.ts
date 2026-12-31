import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import BuildingEntry from '../../../city-improvement/BuildingEntry';
import { Game } from '@civ-clone/core-game';
/** The advances each of the Wonders in `table` brings its builder at once. */
export declare const getRules: (
  table: BuildingEntry[],
  game: Pick<Game, 'playerResearch'>
) => BuildingComplete[];
/** Once a civilization has a small Wonder, no other of its cities goes on building another. */
export declare const oneEachRules: (
  game: Pick<Game, 'cityBuilds'>
) => BuildingComplete[];
export default getRules;
