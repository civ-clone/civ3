import { Grassland, Plains, Tundra } from '../Terrains';
import { Game } from '@civ-clone/core-game';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import { plantedForests } from '../PlantedForest';

/** What a forest can stand on, the likeliest first. */
export const forestGround: (typeof Terrain)[] = [Plains, Grassland, Tundra];

/** The terrain of `forestGround` that `terrain` is, or `null`. */
export const groundOf = (terrain: Terrain): typeof Terrain | null =>
  forestGround.find((Ground) => terrain instanceof Ground) ?? null;

/**
 * What is under the forest on `tile`: what it was planted on. One that was always there stands on Plains, as the manual
 *  has it, but on Tundra where that's all the open land next to it. The game's own maps say for each tile, and ours don't.
 */
export const beneathForest = (
  tile: Tile,
  game: Pick<Game, 'extension'>
): typeof Terrain => {
  const planted = game.extension(plantedForests).on(tile),
    around = tile
      .getNeighbours()
      .map((neighbour: Tile) => groundOf(neighbour.terrain()))
      .filter((Ground) => Ground !== null);

  return (
    forestGround.find(({ name }) => name === planted?.terrain()) ??
    (around.length > 0 && around.every((Ground) => Ground === Tundra)
      ? Tundra
      : Plains)
  );
};

export default beneathForest;
