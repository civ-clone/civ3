import { Forest, Grassland, Plains, Sea, Tundra } from '../world/Terrains';
import { Iron } from '../world/TerrainFeatures';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import { expect } from 'chai';
import { plantedForests } from '../world/PlantedForest';
import { setUp } from './lib/game';

describe('what a forest leaves', function (): void {
  this.timeout(20000);

  const name = (tile: Tile): string => tile.terrain().constructor.name,
    // Tundra in the north, Grassland in the south, and a forest on the edge of the two and in each.
    terrain = (x: number, y: number): typeof Terrain =>
      x >= 14
        ? Sea
        : x === 5 && [3, 8, 13].includes(y)
        ? Forest
        : y < 8
        ? Tundra
        : Grassland;

  it('should be what it was planted on, each time', async (): Promise<void> => {
    const { game, at } = await setUp(terrain);

    [at(9, 3), at(9, 13)].forEach((tile) => {
      const before = name(tile);

      for (let times = 0; times < 2; times++) {
        tile.setTerrain(new Forest());
        // As the order to clear one does.
        tile.setTerrain(new Plains());
        expect(name(tile)).to.equal(before);
      }
    });

    expect(game.extension(plantedForests).length).to.equal(0);
  });

  it('should be Plains for one that was always there, but Tundra with nothing else open beside it', async (): Promise<void> => {
    const { at } = await setUp(terrain);

    expect(
      [3, 8, 13].map((y) => {
        const tile = at(5, y);

        tile.setTerrain(new Plains());

        return name(tile);
      })
    ).to.deep.equal(['Tundra', 'Plains', 'Plains']);
  });

  it('should keep what lies there', async (): Promise<void> => {
    const { game, at } = await setUp(terrain),
      tile = at(9, 3);

    game.terrainFeatures.register(new Iron(tile.terrain()));
    tile.setTerrain(new Forest());
    tile.setTerrain(new Plains());
    expect(
      game.terrainFeatures
        .getByTerrain(tile.terrain())
        .map((feature) => feature.constructor.name)
    ).to.deep.equal(['Iron']);
  });
});
