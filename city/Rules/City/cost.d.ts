import Cost from '@civ-clone/core-city/Rules/Cost';
import { Game } from '@civ-clone/core-game';
/** What a citizen eats a turn, but for those who resist, who go without. */
export declare const FOOD_EATEN = 2;
export declare const getRules: (
  game: Pick<Game, 'cityBuilds' | 'cityGrowth' | 'extension' | 'specialists'>
) => Cost[];
export default getRules;
