import registerBuildRoute from '@civ-clone/base-unit-action-build-route/registerRules';
import registerGoTo from '@civ-clone/base-unit-action-goto/registerRules';
import { setUp } from './lib/game';
import { Client } from '@civ-clone/core-client/Client';
import { ActiveUnit } from '@civ-clone/library-unit/PlayerActions';
import BasePathFinder from '@civ-clone/simple-world-path/BasePathFinder';
import Colonists, {
  LOOKED_FOR_EVERY,
  GIVEN_UP_FOR,
} from '../computer-player/Strategies/Colonists';
import Colony from '../colonies/Colony';
import { Palace } from '../city-improvement/CityImprovements';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { Warrior, Workers } from '../unit/Units';
import { Wine } from '../world/TerrainFeatures';
import drawBorders from '../culture/lib/borders';
import { expect } from 'chai';
import { networkOf } from '../resources/lib/network';

describe('computer players’ colonies', function (): void {
  this.timeout(20000);

  // Wine in nobody's land, a few tiles from the capital of a player with three cities.
  const withWine = async (cities = 3) => {
    const setting = await setUp(),
      { game, player, at, addCity } = setting,
      site = at(9, 5),
      home = addCity(player, 3, 5),
      strategy = new Colonists(game);

    [
      [3, 11],
      [3, 17],
    ]
      .slice(0, cities - 1)
      .forEach(([x, y]) => addCity(player, x, y));
    game.cityImprovements.register(new Palace(home, game.rules));
    registerBuildRoute(game);
    registerGoTo(game);
    game.pathFinders.register(BasePathFinder);
    game.terrainFeatures.unregister(...game.terrainFeatures.entries());
    game.terrainFeatures.register(new Wine(site.terrain()));
    game.playerWorlds.getByPlayer(player).register(site);
    drawBorders(game);

    return {
      ...setting,
      home,
      site,
      strategy,
      workers: (x: number, y: number): Workers =>
        new Workers(null, player, at(x, y), game.rules),
      act: (unit: Workers): boolean =>
        strategy.handles(new ActiveUnit(player, unit)) &&
        strategy.attempt(new ActiveUnit(player, unit)),
      where: (): string[] =>
        game.tileImprovements
          .entries()
          .filter((one) => one instanceof Colony)
          .map((one) => `${one.tile().x()},${one.tile().y()}`),
      // A turn of the player's, with all its workers asked.
      turn(this: void, units: Workers[]): boolean[] {
        game.turn.increment();
        game.rules.process(TurnStart, player);

        return units.map(
          (unit) =>
            !unit.destroyed() &&
            unit.busy() === null &&
            strategy.attempt(new ActiveUnit(player, unit))
        );
      },
    };
  };

  it('should lay a road to a luxury they lack, and settle there', async (): Promise<void> => {
    const { game, home, workers, turn, where } = await withWine(),
      units = [workers(3, 5), workers(3, 5)];

    for (let i = 0; i < 60 && where().length === 0; i++) {
      turn(units);
    }

    expect(where()).to.eql(['9,5']);
    expect(units.map((unit) => unit.destroyed())).to.eql([true, false]);
    game.turn.increment();
    expect(networkOf(game).sources(home, Wine)).to.equal(1);

    // It has what it went for.
    for (let i = 0; i < 2 * LOOKED_FOR_EVERY; i++) {
      expect(turn([units[1], workers(3, 5)])).to.eql([false, false]);
    }
  });

  it('should join the road up behind them when they set out from elsewhere', async (): Promise<void> => {
    const { workers, turn, where } = await withWine(),
      units = [workers(9, 5), workers(3, 5)];

    for (let i = 0; i < 80 && where().length === 0; i++) {
      turn(units.slice(0, 1));
    }

    expect(where()).to.eql(['9,5']);
  });

  it('should stay at home with few cities, for a last worker, or where it isn’t safe', async (): Promise<void> => {
    const small = await withWine(2);

    small.workers(3, 5);
    expect(small.act(small.workers(3, 5))).to.equal(false);

    const { game, enemy, at, act, workers } = await withWine(),
      only = workers(3, 5);

    expect(act(only)).to.equal(false);
    workers(3, 5);

    const guard = new Warrior(null, enemy, at(10, 6), game.rules);

    expect(act(only)).to.equal(false);
    guard.destroy();
    // They don't look again at once.
    expect(act(only)).to.equal(false);
    for (let i = 0; i < LOOKED_FOR_EVERY; i++) {
      game.turn.increment();
    }
    expect(act(only)).to.equal(true);
  });

  it('should give up on one that an enemy comes to, and try it again in time', async (): Promise<void> => {
    const { game, enemy, at, act, workers } = await withWine(),
      units = [workers(3, 5), workers(3, 5)],
      errands = (): number =>
        game.strategyNotes
          .entries()
          .filter((note) => note.key().includes('colony')).length;

    expect(act(units[0])).to.equal(true);
    expect(errands()).to.equal(1);
    // One lot of workers at a time.
    expect(act(units[1])).to.equal(false);
    expect(errands()).to.equal(1);

    const guard = new Warrior(null, enemy, at(10, 6), game.rules);

    expect(act(units[1])).to.equal(false);
    expect(errands()).to.equal(0);
    guard.destroy();

    for (let i = 0; i < GIVEN_UP_FOR; i++) {
      game.turn.increment();
    }
    expect(act(units[1])).to.equal(false);
    for (let i = 0; i < LOOKED_FOR_EVERY; i++) {
      game.turn.increment();
    }
    expect(act(units[1])).to.equal(true);
  });

  it('should not go for more of what a colony of theirs is on, though it is cut off', async (): Promise<void> => {
    const { game, player, at, act, workers } = await withWine();

    game.terrainFeatures.register(new Wine(at(9, 9).terrain()));
    new Colony(at(9, 9), player, game.rules);
    workers(3, 5);
    expect(act(workers(3, 5))).to.equal(false);
  });

  it('should be left to a person to found', async (): Promise<void> => {
    const { game, player, strategy, workers } = await withWine(),
      handles = (): boolean =>
        strategy.handles(new ActiveUnit(player, workers(3, 5)));

    expect(handles()).to.equal(true);
    game.clients.register(new Client(player));
    expect(handles()).to.equal(false);
  });
});
