import { Settlers, Spearman } from '../unit/Units';
import City from '@civ-clone/core-city/City';
import { Palace } from '../city-improvement/CityImprovements';
import Player from '@civ-clone/core-player/Player';
import { capitalOf } from '../culture/lib/flips';
import { centrality } from '../city-improvement/lib/newCapital';
import { expect } from 'chai';
import { foreigners } from '../culture/Foreigners';
import { setUp } from './lib/game';

describe('where the capital goes once it is lost', function (): void {
  this.timeout(20000);

  const start = async () => {
    const setting = await setUp(),
      { addCity, game, player } = setting,
      capital = addCity(player, 2, 2, 5),
      moved: [Player, City, City][] = [],
      changed: [City | null, City | null][] = [];

    if (capitalOf(player, game) === null) {
      new Palace(capital, game.rules);
    }

    game.engine.on('palace:moved', (...told: [Player, City, City]) =>
      moved.push(told)
    );
    game.engine.on(
      'palace:changed',
      (_: Player, from: City | null, to: City | null) =>
        changed.push([from, to])
    );

    return { ...setting, capital, changed, moved };
  };

  it('should be the largest of their cities, with one there and no more', async (): Promise<void> => {
    const { addCity, capital, changed, enemy, game, moved, player } =
      await start();

    addCity(player, 12, 2, 3);

    const larger = addCity(player, 2, 14, 5);

    expect(capitalOf(player, game) === capital).to.equal(true);
    capital.capture(enemy);
    expect(capitalOf(player, game) === larger).to.equal(true);
    expect(
      game.cityImprovements
        .getByType(Palace)
        .filter((palace) => palace.city().player() === player).length
    ).to.equal(1);
    expect(
      moved.map(([who, to, from]) => [
        who === player,
        to === larger,
        from === capital,
      ])
    ).to.eql([[true, true, true]]);

    const [from, to] = changed[changed.length - 1];

    expect([from === capital, to === larger]).to.eql([true, true]);
  });

  it('should count citizens by their nationality, who guards it, and what is near', async (): Promise<void> => {
    const { addCity, enemy, game, player } = await start(),
      city = addCity(player, 2, 13, 4);

    expect(centrality(city, game)).to.equal(12);
    game.extension(foreigners).forPlayer(city, enemy).setCitizens(2);
    expect(centrality(city, game)).to.equal(8);
    new Spearman(null, player, city.tile(), game.rules);
    new Settlers(null, player, city.tile(), game.rules);
    expect(centrality(city, game)).to.equal(9);
    // A town and a city within 8 tiles, and a town further off.
    addCity(player, 10, 13, 6);
    addCity(player, 6, 15, 7);
    addCity(player, 12, 9, 6);
    expect(centrality(city, game)).to.equal(12);
  });

  it('should be the older of two as good, and nowhere with none left', async (): Promise<void> => {
    const { addCity, capital, enemy, game, moved, player } = await start(),
      older = addCity(player, 12, 2, 3);

    addCity(player, 2, 14, 3);
    capital.capture(enemy);
    expect(capitalOf(player, game) === older).to.equal(true);
    game.cities.getByPlayer(player).forEach((city) => city.capture(enemy));
    expect(capitalOf(player, game)).to.equal(null);
    expect(moved.every(([, to]) => to !== capital)).to.equal(true);
  });

  it('should stay where it is when another city falls', async (): Promise<void> => {
    const { addCity, capital, enemy, game, moved, player } = await start();

    addCity(player, 12, 2, 3).capture(enemy);
    expect(capitalOf(player, game) === capital).to.equal(true);
    expect(moved.length).to.equal(0);
  });
});
