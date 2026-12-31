import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import { Game } from '@civ-clone/core-game';
/** How many shields a citizen is worth, and how many times what's missing costs while the box is empty. */
export declare const SHIELDS_A_CITIZEN = 20;
export declare const EMPTY_BOX = 2;
export type HurryGame = Pick<
  Game,
  | 'cityBuilds'
  | 'cityGrowth'
  | 'extension'
  | 'pendingEffects'
  | 'playerGovernments'
  | 'strategyNotes'
  | 'turn'
>;
/** What can be hurried at all: a unit or a building, never a Wonder of either kind or a part of the spaceship. */
export declare const mayHurry: (cityBuild: CityBuild) => boolean;
/** Whether the people of `city` would take such an order: not in disorder, nor while anybody there resists. */
export declare const obeys: (
  city: City,
  game: Pick<Game, 'extension' | 'pendingEffects'>
) => boolean;
/** How many citizens `shields` are, with nothing in the box yet or with something. */
export declare const citizensFor: (shields: number, empty: boolean) => number;
/**
 * How many citizens it takes to finish what `city` builds, or `null` where they can't: only some governments spend
 *  them, and never more than half the city.
 */
export declare const citizensToHurry: (
  city: City,
  game: HurryGame
) => number | null;
/** Spends those citizens. The city completes what it builds as it would have, at the start of its next turn. */
export declare const hurryWithCitizens: (
  city: City,
  game: HurryGame
) => boolean;
export default hurryWithCitizens;
