import { KEEP_FEATURES } from './terrain-changed';
import PlantedForest, { plantedForests } from '../../PlantedForest';
import Before from '@civ-clone/core-rule/Priorities/Before';
import { Shield } from '../../TerrainFeatures';
import { beneathForest, groundOf } from '../../lib/beneath';
import { COMPLETE } from '@civ-clone/base-unit-action-clear-forest/ClearForest';
import ClearingForest from '@civ-clone/base-unit-action-clear-forest/Rules/ClearingForest';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Forest } from '../../Terrains';
import { Game } from '@civ-clone/core-game';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TerrainChanged from '@civ-clone/core-world/Rules/TerrainChanged';
import Tile from '@civ-clone/core-world/Tile';

/** A forest that goes leaves what was under it, whatever the shared order to clear one makes of the tile. */
export const getRules = (game: Game): TerrainChanged[] => [
  new TerrainChanged(
    'civ3-world:terrain-changed/plant-forest',
    // Before the terrain's features are moved or lost.
    new Before(KEEP_FEATURES),
    new Criterion(
      (tile: Tile, from: Terrain, to: Terrain): boolean =>
        to instanceof Forest && groundOf(from) !== null
    ),
    new Effect((tile: Tile, from: Terrain): void => {
      const forests = game.extension(plantedForests),
        before = forests.on(tile);

      if (before !== null) {
        forests.unregister(before);
      }

      forests.register(
        new PlantedForest(
          tile,
          groundOf(from)!.name,
          game.terrainFeatures
            .getByTerrain(from)
            .some((feature) => feature instanceof Shield)
        )
      );
    })
  ),

  new TerrainChanged(
    'civ3-world:terrain-changed/stop-clearing',
    new Criterion(
      (tile: Tile, from: Terrain, to: Terrain): boolean =>
        from instanceof Forest && !(to instanceof Forest)
    ),
    // A warmer world can take a forest before they're done with it: they'd make Plains of whatever is there now. Whoever has
    //  just cleared it isn't busy by now.
    new Effect((tile: Tile): void =>
      game.units
        .getByTile(tile)
        .filter((unit) => unit.busy() instanceof ClearingForest)
        .forEach((unit) => {
          game.pendingEffects.unregister(
            ...game.pendingEffects
              .getByTarget(unit)
              .filter((effect) => effect.handler() === COMPLETE)
          );
          unit.setBusy();
          unit.setActive();
        })
    )
  ),

  new TerrainChanged(
    'civ3-world:terrain-changed/beneath-forest',
    // Once everything else has followed the first change.
    new Low(),
    new Criterion(
      (tile: Tile, from: Terrain, to: Terrain): boolean =>
        from instanceof Forest && groundOf(to) !== null
    ),
    new Effect((tile: Tile, from: Terrain, to: Terrain): void => {
      const Ground = beneathForest(tile, game),
        forests = game.extension(plantedForests),
        planted = forests.on(tile);

      if (planted !== null) {
        forests.unregister(planted);
      }

      if (groundOf(to) !== Ground) {
        tile.setTerrain(new Ground());
      }

      if (planted?.shield()) {
        game.terrainFeatures.register(new Shield(tile.terrain()));
        tile.clearYieldCache(null);
        game.players.forEach((player) => tile.clearYieldCache(player));
      }
    })
  ),
];

export default getRules;
