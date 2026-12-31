import FoodExhausted from '@civ-clone/core-city-growth/Rules/FoodExhausted';
import { expect } from 'chai';
import { setUp } from './lib/game';

describe('hunger', function (): void {
  this.timeout(20000);

  it('should take citizens from a city, but never the last', async (): Promise<void> => {
    const { game, player, addCity } = await setUp(),
      city = addCity(player, 5, 5, 2),
      growth = game.cityGrowth.getByCity(city);

    game.rules.process(FoodExhausted, growth);
    expect(growth.size()).to.equal(1);
    game.rules.process(FoodExhausted, growth);
    expect(growth.size()).to.equal(1);
    expect(city.destroyed()).to.equal(false);
  });
});
