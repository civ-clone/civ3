import { Food, Production } from '../world/Yields';
import { Grassland, Plains, Sea } from '../world/Terrains';
import City from '@civ-clone/core-city/City';
import { Mine } from '../world/TileImprovements';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { expect } from 'chai';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { setUp } from './lib/game';

describe('where a computer player’s citizens work', function (): void {
  this.timeout(20000);

  // Plains in the north, mined, and grassland south of them.
  const start = async (size: number) => {
      const setting = await setUp((x, y) =>
          x >= 14 ? Sea : y < 8 ? Plains : Grassland
        ),
        { game, player, enemy, at, addCity } = setting;

      // Nobody works a tile they haven't seen.
      [player, enemy].forEach((one) =>
        game.playerWorlds
          .getByPlayer(one)
          .register(
            ...Array.from({ length: 200 }, (_, index) =>
              at(index % 14, 2 + Math.floor(index / 14))
            )
          )
      );

      const city = addCity(enemy, 6, 8, size, true);

      [6, 7, 8].forEach((y) =>
        [4, 5, 6, 7, 8].forEach((x) => {
          if (y !== 8 || x !== 6) {
            new Mine(at(x, y), game.rules);
          }
        })
      );

      return { ...setting, city };
    },
    makes = (city: City, Type: any): number => reduceYield(city.yields(), Type);

  it('should be for shields once the city can’t grow, with food enough to feed it', async (): Promise<void> => {
    const { game, enemy, city } = await start(6),
      before = makes(city, Production);

    game.rules.process(TurnStart, enemy);
    expect(makes(city, Food)).to.be.within(0, 1);
    expect(makes(city, Production)).to.be.above(before);

    // Every citizen has a place still, and so they do a turn later.
    const count = (): number => game.workedTiles.getByCity(city).length,
      placed = count(),
      shields = makes(city, Production);

    expect(placed).to.equal(7);
    game.rules.process(TurnStart, enemy);
    expect(count()).to.equal(placed);
    expect(makes(city, Production)).to.equal(shields);
  });

  it('should leave a city that can grow the food to', async (): Promise<void> => {
    // It has five tiles with food for that within its borders.
    const { game, enemy, city } = await start(5);

    game.rules.process(TurnStart, enemy);
    expect(makes(city, Food)).to.be.within(2, 3);
  });

  it('should be left to a person', async (): Promise<void> => {
    const { game, player, addCity } = await start(6),
      Client = require('@civ-clone/core-client/Client').default,
      city = addCity(player, 2, 15, 6, true),
      worked = (): string =>
        game.workedTiles
          .getByCity(city)
          .map((one) => `${one.tile().x()},${one.tile().y()}`)
          .join(' ');

    game.clients.register(new Client(player));

    const before = worked();

    game.rules.process(TurnStart, player);
    expect(worked()).to.equal(before);
  });
});
