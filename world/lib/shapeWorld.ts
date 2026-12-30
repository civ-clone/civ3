import {
  Coast,
  Desert,
  FloodPlain,
  Mountains,
  Ocean,
  Sea,
  Volcano,
} from '../Terrains';
import Terrain from '@civ-clone/core-terrain/Terrain';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import hasRiver from './river';

/** How far, in tiles, the Sea reaches beyond the Coast. */
export const SEA_WIDTH = 2;

/** The share of the world's Mountains that are Volcanoes. The rules file doesn't give one, so this is a guess. */
export const VOLCANO_SHARE = 0.06;

const change = (
  tile: Tile,
  TerrainType: new () => Terrain
): void => {
  tile.setTerrain(new TerrainType());
  tile.clearYieldCache(null);
};

/**
 * Tells a world's water apart, as a generator makes only Ocean: the Coast beside the land, the Sea for `SEA_WIDTH` tiles
 *  beyond it, and the Ocean past that. A lake is all Coast.
 */
export const shapeWater = (world: World): void => {
  let shore: Tile[] = world.filter((tile: Tile): boolean => tile.isLand());
  const seen = new Set<Tile>(shore);

  for (let distance = 0; distance <= SEA_WIDTH; distance++) {
    shore = shore
      .flatMap((tile: Tile): Tile[] => tile.getNeighbours())
      .filter((tile: Tile): boolean => {
        if (seen.has(tile)) {
          return false;
        }

        seen.add(tile);

        return tile.terrain() instanceof Ocean;
      });

    shore.forEach((tile: Tile): void =>
      change(tile, distance === 0 ? Coast : Sea)
    );
  }
};

/** Turns a few Mountains into Volcanoes, and the Desert a river crosses into Flood Plain, keeping the river. */
export const shapeLand = (
  world: World,
  terrainFeatureRegistry: TerrainFeatureRegistry,
  randomNumberGenerator: () => number
): void =>
  world.forEach((tile: Tile): void => {
    if (
      tile.terrain() instanceof Mountains &&
      randomNumberGenerator() < VOLCANO_SHARE
    ) {
      change(tile, Volcano);

      return;
    }

    if (
      tile.terrain() instanceof Desert &&
      hasRiver(tile, terrainFeatureRegistry)
    ) {
      const features = terrainFeatureRegistry.getByTerrain(tile.terrain());

      change(tile, FloodPlain);

      terrainFeatureRegistry.unregister(...features);
      terrainFeatureRegistry.register(
        ...features.map(
          (feature) =>
            new (feature.constructor as new (
              terrain: Terrain
            ) => typeof feature)(tile.terrain())
        )
      );
    }
  });
