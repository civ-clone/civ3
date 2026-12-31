import { Build } from '@civ-clone/core-city-build/Rules/Build';
import BuildingEntry from '../../BuildingEntry';
import { Game } from '@civ-clone/core-game';
/** A city has one of each building, whether it built it or a Wonder gives it. */
export declare const notBuiltRule: (game: Game) => Build;
/**
 * What the buildings in `table` need that no requirement says: where their city is, a government, and several of another
 *  building across the player's cities.
 */
export declare const siteRules: (
  table: BuildingEntry[],
  area: string,
  game: Game
) => Build[];
export declare const getRules: (table: BuildingEntry[], game: Game) => Build[];
export default getRules;
