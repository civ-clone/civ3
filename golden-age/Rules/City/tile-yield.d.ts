import CityTileYield from '@civ-clone/core-city/Rules/CityTileYield';
import { Game } from '@civ-clone/core-game';
/**
 * In a golden age, each tile that makes a shield makes one more, and each that makes commerce the same. What the
 *  government takes comes after, so where it takes one off anything over two, a tile that makes two is no better.
 */
export declare const getRules: (
  game: Pick<Game, 'pendingEffects' | 'playerGovernments' | 'turn'>
) => CityTileYield[];
export default getRules;
