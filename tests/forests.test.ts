import { Forest, Grassland, Plains, Sea, Tundra } from '../world/Terrains';
import { Iron, Shield } from '../world/TerrainFeatures';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import { expect } from 'chai';
import { plantedForests } from '../world/PlantedForest';
import { setUp } from './lib/game';
import { Workers } from '../unit/Units';
import { ClearForest } from '../unit/Actions';
import { Production } from '../world/Yields';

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

  it('should be done once by all the workers at it, each as fast again', async (): Promise<void> => {
    const { game, player, addCity, at } = await setUp(terrain),
      turnsFor = (x: number, workers: number): [number, string, boolean] => {
        const tile = at(x, 13);

        tile.setTerrain(new Forest());

        const units = Array.from(
          { length: workers },
          () => new Workers(null, player, tile, game.rules)
        );

        units.forEach((unit) =>
          unit.action(
            unit.actions(tile).find((action) => action instanceof ClearForest)!
          )
        );

        let turns = 0;

        while (tile.terrain() instanceof Forest && turns < 20) {
          turns++;
          game.turn.increment();
          units.forEach(
            (unit) => unit.busy()?.validate() && unit.busy()!.process()
          );
        }

        const done = units.every((unit) => unit.busy() === null);

        // Whoever was still at it would end here.
        for (let more = 0; more < 5; more++) {
          game.turn.increment();
          units.forEach(
            (unit) => unit.busy()?.validate() && unit.busy()!.process()
          );
        }

        return [turns, name(tile), done];
      };

    addCity(player, 3, 10, 1);
    expect(turnsFor(9, 1)).to.deep.equal([4, 'Grassland', true]);
    expect(turnsFor(11, 2)).to.deep.equal([2, 'Grassland', true]);
  });

  it('should have the shield it had', async (): Promise<void> => {
    const { game, player, at } = await setUp(terrain),
      tile = at(9, 13),
      shields = (): number =>
        tile
          .yields(player)
          .filter((tileYield) => tileYield instanceof Production)
          .reduce((total, tileYield) => total + tileYield.value(), 0);

    game.terrainFeatures
      .getByTerrain(tile.terrain())
      .forEach((feature) => game.terrainFeatures.unregister(feature));
    game.terrainFeatures.register(new Shield(tile.terrain()));
    tile.clearYieldCache(player);
    expect(shields()).to.equal(1);
    tile.setTerrain(new Forest());
    expect(shields()).to.equal(2);
    tile.setTerrain(new Plains());
    expect([name(tile), shields()]).to.deep.equal(['Grassland', 1]);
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
