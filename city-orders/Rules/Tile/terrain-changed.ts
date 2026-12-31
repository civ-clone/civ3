import City from '@civ-clone/core-city/City';
import ClearedForest, { clearedForests } from '../../ClearedForest';
import { FOREST_SHIELDS, giveShields, takesShields } from '../../lib/given';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Forest } from '../../../world/Terrains';
import { Game } from '@civ-clone/core-game';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TerrainChanged from '@civ-clone/core-world/Rules/TerrainChanged';
import Terraforms from '@civ-clone/base-unit-trait-terraforms/Terraforms';
import Tile from '@civ-clone/core-world/Tile';

/** The first time a tile's forest is cleared, by those at work on it, their nearest city has its shields. */
export const getRules = (game: Game): TerrainChanged[] => [
  new TerrainChanged(
    'civ3-city-orders:terrain-changed/forest-shields',
    new Criterion(
      (tile: Tile, from: Terrain, to: Terrain): boolean =>
        from instanceof Forest &&
        !(to instanceof Forest) &&
        !game.extension(clearedForests).has(tile)
    ),
    new Effect((tile: Tile): void => {
      // Not by a warmer world, under soldiers who happen to be there.
      const unit = game.units
        .getByTile(tile)
        .find((unit) => unit.hasTrait(Terraforms));

      if (unit === undefined) {
        return;
      }

      game.extension(clearedForests).register(new ClearedForest(tile));

      const [city] = game.cities
        .getByPlayer(unit.player())
        .filter((city: City): boolean => !city.destroyed())
        .sort(
          (a: City, b: City): number =>
            a.tile().distanceFrom(tile) - b.tile().distanceFrom(tile)
        );

      if (city !== undefined && takesShields(city, game)) {
        giveShields(city, FOREST_SHIELDS, 'ClearForest', game);
      }
    })
  ),
];

export default getRules;
