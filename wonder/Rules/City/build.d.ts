import { Build } from '@civ-clone/core-city-build/Rules/Build';
import BuildingEntry from '../../../city-improvement/BuildingEntry';
import { Game } from '@civ-clone/core-game';
/**
 * What a small Wonder needs that no requirement says: that its player has none already, and the armies some want, as many
 *  as the entry says or one that has won a battle.
 */
export declare const getRules: (table: BuildingEntry[], game: Game) => Build[];
export default getRules;
