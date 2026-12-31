import { Electricity } from '../../science/Advances';
import { Game } from '@civ-clone/core-game';
import { Irrigation } from '../TileImprovements';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import hasFreshWater from './freshWater';

/**
 * Whether `player` has the water to irrigate `tile` with: fresh water on it or beside it, irrigation beside it, or
 *  Electricity, which needs neither.
 */
export const hasWater = (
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
): boolean =>
  playerResearch.getByPlayer(player).completed(Electricity) ||
  hasFreshWater(tile, terrainFeatures) ||
  tile
    .getAdjacent()
    .some(
      (beside) =>
        cities.getByTile(beside) === null &&
        tileImprovements
          .getByTile(beside)
          .some((improvement) => improvement instanceof Irrigation)
    );

export default hasWater;
