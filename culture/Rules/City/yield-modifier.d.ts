import { Game } from '@civ-clone/core-game';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
export declare const RESISTANCE = 'civ3-culture:resistance';
/** Those of a city's people who resist don't work: of what it makes, their share is lost, but for its food. */
export declare const getRules: (
  game: Pick<Game, 'cityGrowth' | 'extension'>
) => YieldModifier[];
export default getRules;
