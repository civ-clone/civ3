import { ArmyUnit, Settlers, Spearman, Swordman } from '../unit/Units';
import { ActiveUnit } from '@civ-clone/library-unit/PlayerActions';
import Airlifts from '../computer-player/Strategies/Airlifts';
import { Airport } from '../city-improvement/CityImprovements';
import Client from '@civ-clone/core-client/Client';
import { membersOf } from '../unit/lib/army';
import { Normal } from '@civ-clone/core-rule/Priorities';
import { Monarchy } from '../government/Governments';
import Priority from '@civ-clone/core-strategy/Rules/Priority';
import Unit from '@civ-clone/core-unit/Unit';
import { expect } from 'chai';
import { makePeace } from '@civ-clone/base-diplomacy/lib/declareWar';
import { dependenciesOf } from '../diplomacy/registerRules';
import { setUp } from './lib/game';

describe('computer players’ airlifts', function (): void {
  this.timeout(20000);

  /** A city near the enemy's and one far from it, each with an Airport, and two to keep the second. */
  const atWar = async ({
    airports = 2,
    citizens = 3,
    guards = 2,
    nearer = 1,
  } = {}) => {
    const setting = await setUp(),
      { game, player, enemy, at, addCity } = setting,
      front = addCity(player, 10 + nearer, 3, 3),
      rear = addCity(player, 2, 13, citizens),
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
    const { act, unitOf } = await atWar({ guards: 1 });

    expect(act(unitOf(Swordman))).to.equal(false);

    const kept = await atWar();

    expect(kept.act(kept.unitOf(Settlers))).to.equal(false);
    // Nor anybody better at holding a city, of whom a larger one keeps more.
    expect(kept.act(kept.unitOf(Spearman))).to.equal(false);

    for (const [guards, goes] of [
      [2, false],
      [3, true],
    ] as [number, boolean][]) {
      const large = await atWar({ citizens: 8, guards });

      expect(large.act(large.unitOf(Swordman))).to.equal(goes);
    }
  });

  it('should leave a city as many as keep order in it by martial law', async (): Promise<void> => {
    for (const [guards, goes] of [
      [2, false],
      [3, true],
    ] as [number, boolean][]) {
      const { act, game, player, unitOf } = await atWar({
        citizens: 7,
        guards,
      });

      game.playerGovernments.getByPlayer(player).set(new Monarchy());
      expect(act(unitOf(Swordman))).to.equal(goes);
    }
  });

  it('should take nobody who is hurt, a person’s, or needed where they are', async (): Promise<void> => {
    const { act, at, enemy, game, player, unitOf } = await atWar(),
      hurt = unitOf(Swordman),
      whole = unitOf(Swordman);

    hurt.setDamage(1);
    expect(act(hurt)).to.equal(false);

    const besieging = new Swordman(null, enemy, at(4, 13), game.rules);

    expect(act(whole)).to.equal(false);
    besieging.destroy();

    const person = new Client(player);

    game.clients.register(person);
    expect(act(whole)).to.equal(false);
    game.clients.unregister(person);
    expect(act(whole)).to.equal(true);
  });

  it('should come after whoever an army waits for has joined it, and before anything else', async (): Promise<void> => {
    const { game, player, rear, unitOf } = await atWar(),
      army = new ArmyUnit(null, player, rear.tile(), game.rules),
      ordered = (unit: Unit): string[] =>
        game.strategies
          .ordered(new ActiveUnit(player, unit))
          .map((strategy) => strategy.constructor.name),
      names = ordered(unitOf(Swordman));

    expect(names.indexOf('Leaders')).to.be.within(
      0,
      names.indexOf('Airlifts') - 1
    );

    // (those of the computer player every rule set shares have no priority of their own, and come last)
    expect(
      game.rules
        .process(
          Priority,
          new ActiveUnit(player, unitOf(Swordman)),
          new Airlifts(game)
        )
        .map((priority: unknown) => priority instanceof Normal)
    ).to.deep.equal([true]);

    const recruit = unitOf(Swordman);

    await game.strategies.attempt(new ActiveUnit(player, recruit));
    expect(membersOf(army, game).length).to.equal(1);
  });

  it('should be only for somewhere far nearer', async (): Promise<void> => {
    const near = await atWar({ nearer: -2 });

    expect(near.act(near.unitOf(Swordman))).to.equal(false);
  });

  it('should need two Airports, and a war', async (): Promise<void> => {
    const one = await atWar({ airports: 1 });

    expect(one.act(one.unitOf(Swordman))).to.equal(false);

    const { act, game, player, enemy, unitOf } = await atWar();

    makePeace(dependenciesOf(game), player, enemy);
    expect(act(unitOf(Swordman))).to.equal(false);
  });
});
