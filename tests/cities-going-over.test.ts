import CanGainCity from '@civ-clone/core-city/Rules/CanGainCity';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { cultureStores } from '@civ-clone/base-yield-culture/CultureStore';
import { expect } from 'chai';
import { foreigners } from '../culture/Foreigners';
import { setUp } from './lib/game';

describe('a city that would go over to a rival', (): void => {
  // The player's second city, full of the enemy's people, with nobody in it and luck against them.
  const start = async () => {
    const { game, player, enemy, at, addCity, roll } = await setUp();

    addCity(player, 3, 3, 3);
    const theirs = addCity(enemy, 10, 10, 3);
    const city = addCity(player, 8, 8, 6);

    game.extension(foreigners).forPlayer(city, enemy).setCitizens(5);
    game.extension(cultureStores).forCity(theirs).add(500);
    roll(0);

    return { city, enemy, game, player };
  };

  it('should go to them', async (): Promise<void> => {
    const { city, enemy, game, player } = await start();

    game.rules.process(TurnStart, player);

    expect(city.player() === enemy).to.equal(true);
  });

  it('should stay where they can have no more cities', async (): Promise<void> => {
    const { city, enemy, game, player } = await start();

    game.rules.register(
      new CanGainCity(
        'test:no-room',
        new Criterion((city: City, to: Player): boolean => to === enemy),
        new Effect((): boolean => false)
      )
    );
    game.rules.process(TurnStart, player);

    expect(city.player() === player).to.equal(true);
  });
});
