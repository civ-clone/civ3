import { Settlers, Spearman, Swordman } from '../unit/Units';
import { ActiveUnit } from '@civ-clone/library-unit/PlayerActions';
import Airlifts from '../computer-player/Strategies/Airlifts';
import { Airport } from '../city-improvement/CityImprovements';
import Unit from '@civ-clone/core-unit/Unit';
import { expect } from 'chai';
import { makePeace } from '@civ-clone/base-diplomacy/lib/declareWar';
import { dependenciesOf } from '../diplomacy/registerRules';
import { setUp } from './lib/game';

describe('computer players’ airlifts', function (): void {
  this.timeout(20000);

  /** A city near the enemy's and one far from it, each with an Airport, and two to keep the second. */
  const atWar = async (airports = 2, guards = 2) => {
    const setting = await setUp(),
      { game, player, enemy, at, addCity } = setting,
      front = addCity(player, 10, 3, 3),
      rear = addCity(player, 4, 13, 3),
      strategy = new Airlifts(game),
      unitOf = (Type: any): Unit =>
        new Type(null, player, rear.tile(), game.rules);

    addCity(enemy, 12, 3, 3);
    [rear, front]
      .slice(0, airports)
      .forEach((city) =>
        game.cityImprovements.register(new Airport(city, game.rules))
      );
    Array.from({ length: guards }, () => unitOf(Spearman));

    return {
      ...setting,
      act: (unit: Unit): boolean => {
        const action = new ActiveUnit(player, unit);

        return strategy.handles(action) && strategy.attempt(action);
      },
      at,
      front,
      rear,
      unitOf,
    };
  };

  it('should take troops to where the war is, one a turn', async (): Promise<void> => {
    const { act, front, rear, unitOf } = await atWar(),
      units = [unitOf(Swordman), unitOf(Swordman)];

    expect(units.map(act)).to.deep.equal([true, false]);
    expect(units.map((unit) => unit.tile() === front.tile())).to.deep.equal([
      true,
      false,
    ]);
    expect(units[1].tile() === rear.tile()).to.equal(true);
  });

  it('should leave a city its guards, and take nobody who doesn’t fight', async (): Promise<void> => {
    const { act, unitOf } = await atWar(2, 1);

    expect(act(unitOf(Swordman))).to.equal(false);

    const kept = await atWar();

    expect(kept.act(kept.unitOf(Settlers))).to.equal(false);
  });

  it('should need two Airports, and a war', async (): Promise<void> => {
    const one = await atWar(1);

    expect(one.act(one.unitOf(Swordman))).to.equal(false);

    const { act, game, player, enemy, unitOf } = await atWar();

    makePeace(dependenciesOf(game), player, enemy);
    expect(act(unitOf(Swordman))).to.equal(false);
  });
});
