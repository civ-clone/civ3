import BuildingEntry from '../../BuildingEntry';
import { Game } from '@civ-clone/core-game';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
/**
 * What a city's buildings add to its taxes, research and shields: each its percentage of what the city made without
 *  any of them, after corruption and waste. What each building is told to add is the total so far, rounded down, less
 *  what those before it added, so three halves of 1 come to 1 rather than nothing.
 */
export declare const getRules: (
  table: BuildingEntry[],
  game: Pick<Game, 'cityImprovements' | 'landMasses' | 'playerResearch'>
) => YieldModifier[];
export default getRules;
