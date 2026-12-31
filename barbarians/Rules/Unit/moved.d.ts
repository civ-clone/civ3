import BarbarianCamp from '../../BarbarianCamp';
import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Tile from '@civ-clone/core-world/Tile';
/** What is found in a camp. */
export declare const CAMP_GOLD = 25;
export type CampGame = Pick<
  Game,
  'engine' | 'playerTreasuries' | 'rules' | 'tileImprovements'
>;
export declare const campsOn: (
  tile: Tile,
  { tileImprovements }: Pick<Game, 'tileImprovements'>
) => BarbarianCamp[];
/** A civilization's land unit that walks into a camp scatters it, and its player keeps the gold there. */
export declare const getRules: (game: CampGame) => Moved[];
export default getRules;
