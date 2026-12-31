import { AncientCavalry, Crusader } from '../unit/Units';
import { Gold } from '../city/Yields';
import { Ivory } from '../world/TerrainFeatures';
import { KnightsTemplar, StatueOfZeus } from '../wonder/Wonders';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { cityHeritages } from '../culture/CityHeritage';
import { expect } from 'chai';
import { setUp } from './lib/game';
import { touristGold } from '../wonder/Rules/City/tourists';

describe('Wonders once built', function (): void {
  this.timeout(20000);

  it('should bring more to see them the older they are', async (): Promise<void> => {
    expect(
      [999, 1000, 1500, 1501, 1751, 1876, 2001, 2251, 2501, 6000].map(
        touristGold
      )
    ).to.eql([0, 2, 2, 4, 6, 8, 10, 12, 14, 14]);

    const { game, player, addCity } = await setUp(),
      city = addCity(player, 5, 5),
      gold = (): number =>
        city
          .yields()
          .filter((cityYield) => cityYield instanceof Gold)
          .reduce((total, cityYield) => total + cityYield.value(), 0),
      before = gold(),
      heritage = game.extension(cityHeritages).forCity(city),
      year = game.year.value();

    game.cityImprovements.register(new StatueOfZeus(city, game.rules));
    heritage.record('StatueOfZeus', year - 999);
    expect(gold()).to.equal(before);
    heritage.record('StatueOfZeus', year - 1600);
    expect(gold()).to.equal(before + 4);
    // Whoever takes the city doesn't have what its people were proud of.
    heritage.clear();
    expect(gold()).to.equal(before);
  });

  it('should make no units while what they were built with is out of reach', async (): Promise<void> => {
    const { game, player, addCity } = await setUp(),
      city = addCity(player, 5, 5),
      made = (UnitType: any): number =>
        game.units
          .getByPlayer(player)
          .filter((unit) => unit instanceof UnitType).length,
      pass = (turns: number): void =>
        Array.from({ length: turns }).forEach(() => {
          game.turn.increment();
          game.rules.process(TurnStart, player);
        });

    game.cityImprovements.register(
      new StatueOfZeus(city, game.rules),
      new KnightsTemplar(city, game.rules)
    );
    pass(6);
    expect([made(AncientCavalry), made(Crusader)]).to.eql([0, 1]);

    game.terrainFeatures.register(new Ivory(city.tile().terrain()));
    pass(5);
    expect([made(AncientCavalry), made(Crusader)]).to.eql([1, 2]);
  });
});
