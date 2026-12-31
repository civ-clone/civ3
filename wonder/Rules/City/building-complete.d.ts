import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import BuildingEntry from '../../../city-improvement/BuildingEntry';
import { Game } from '@civ-clone/core-game';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import { FreeAdvanceGame } from '../../../science/lib/freeAdvance';
/** The advances each of the Wonders in `table` brings its builder at once. */
export declare const getRules: (
  table: BuildingEntry[],
  game: FreeAdvanceGame
) => BuildingComplete[];
/** Once a civilization has a small Wonder, no other of its cities goes on building another. */
export declare const oneEachRules: (
  game: Pick<Game, 'cityBuilds'>
) => BuildingComplete[];
/**
 * The same as a city's shields go in, for one that came to its player with a small Wonder under way that they have
 *  already, or that a saved game has building one: its shields are kept.
 */
export declare const dropRepeatRules: (
  game: Pick<Game, 'cityBuilds' | 'cityImprovements'>
) => ProcessYield[];
export default getRules;
