import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
/**
 * Whether `player` has the water to irrigate `tile` with: fresh water on it or beside it, irrigation beside it, or
 *  Electricity, which needs neither.
 */
export declare const hasWater: (
  tile: Tile,
  player: Player,
  {
    cities,
    playerResearch,
    terrainFeatures,
    tileImprovements,
  }: Pick<
    Game,
    'cities' | 'playerResearch' | 'terrainFeatures' | 'tileImprovements'
  >
) => boolean;
export default hasWater;
