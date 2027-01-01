import barbarianPlayer, {
  BarbarianPlayerGame,
} from '../../lib/barbarianPlayer';
import Barbarians from '@civ-clone/base-goody-hut-barbarians/Rules/Barbarians';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import Tile from '@civ-clone/core-world/Tile';
import { VILLAGE_BARBARIANS } from '../../../goody-hut/villageTable';
import { Warrior } from '../../../unit/Units';
import spawnUnits from '../../lib/spawnUnits';

export type HordeGame = BarbarianPlayerGame & Pick<Game, 'cities' | 'units'>;

/** The barbarians a village holds, each on empty land beside it. */
export const getRules = (game: HordeGame): Barbarians[] => [
  new Barbarians(
    'civ3-barbarians:goody-hut/barbarians/village',
    new Effect((goodyHut: GoodyHut): void => {
      const tiles = goodyHut
        .tile()
        .getNeighbours()
        .filter(
          (tile: Tile): boolean =>
            tile.isLand() &&
            game.cities.getByTile(tile) === null &&
            game.units.getByTile(tile).length === 0
        );

      if (tiles.length === 0) {
        return;
      }

      const player = barbarianPlayer(game, goodyHut.tile().map());

      let left = VILLAGE_BARBARIANS;

      // One that can't be on its tile leaves its place to another.
      tiles.forEach((tile: Tile): void => {
        if (left > 0) {
          left -= spawnUnits(player, tile, [Warrior], game.rules).length;
        }
      });
    })
  ),
];

export default getRules;
