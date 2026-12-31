import registerBuildRoute from '@civ-clone/base-unit-action-build-route/registerRules';
import registerGoTo from '@civ-clone/base-unit-action-goto/registerRules';
import { setUp } from './lib/game';
import { Client } from '@civ-clone/core-client/Client';
import { ActiveUnit } from '@civ-clone/library-unit/PlayerActions';
import BasePathFinder from '@civ-clone/simple-world-path/BasePathFinder';
import Colonists from '../computer-player/Strategies/Colonists';
import {
  GIVEN_UP_FOR,
  LOOKED_FOR_EVERY,
  TRIED_FOR,
} from '../computer-player/lib/Errands';
import Colony from '../colonies/Colony';
import { Harbour, Palace } from '../city-improvement/CityImprovements';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { Warrior, Workers } from '../unit/Units';
import { Wine } from '../world/TerrainFeatures';
import { Coast, Grassland } from '../world/Terrains';
import drawBorders from '../culture/lib/borders';
import { expect } from 'chai';
import { networkOf } from '../resources/lib/network';

describe('computer players’ colonies', function (): void {
  this.timeout(20000);

  // Wine in nobody's land, a few tiles from the capital of a player with three cities.
  const withWine = async ({
    cities = [
      [3, 5],
      [3, 11],
      [3, 17],
    ],
    harbours = [],
    terrain,
    wine = [[9, 5]],
  }: {
    cities?: number[][];
    harbours?: number[];
    terrain?: Parameters<typeof setUp>[0];
    wine?: number[][];
  } = {}) => {
    const setting = await setUp(terrain),
      { game, player, at, addCity } = setting,
      sites = wine.map(([x, y]) => at(x, y)),
      towns = cities.map(([x, y]) => addCity(player, x, y)),
      [home] = towns,
      strategy = new Colonists(game);

    game.cityImprovements.register(
      new Palace(home, game.rules),
      ...harbours.map((town) => new Harbour(towns[town], game.rules))
    );
    registerBuildRoute(game);
    registerGoTo(game);
    game.pathFinders.register(BasePathFinder);
    game.terrainFeatures.unregister(...game.terrainFeatures.entries());
    game.terrainFeatures.register(
      ...sites.map((tile) => new Wine(tile.terrain()))
    );
    game.playerWorlds.getByPlayer(player).register(...sites);
    drawBorders(game);

    return {
      ...setting,
      errand: (): string | null => {
        const [note] = game.strategyNotes
          .entries()
          .filter((note) => note.key().includes('colony'));

        return note === undefined
          ? null
          : `${note.value().site.x()},${note.value().site.y()}`;
      },
      home,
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
    const small = await withWine({
      cities: [
        [3, 5],
        [3, 11],
      ],
    });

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

  // The capital is on one island, and the wine with another city on the next.
  const islands = {
    cities: [
      [5, 5],
      [5, 12],
      [9, 3],
    ],
    terrain: (x: number): typeof Grassland =>
      x <= 5 || (x >= 9 && x <= 18) ? Grassland : (Coast as any),
    wine: [[15, 9]],
  };

  it('should join it to any city that is joined to the capital, with workers on its own land', async (): Promise<void> => {
    const { turn, where, workers } = await withWine({
        ...islands,
        harbours: [0, 2],
      }),
      // Those that can't get there are asked first.
      units = [workers(5, 5), workers(13, 12), workers(9, 3)];

    for (let i = 0; i < 70 && where().length === 0; i++) {
      turn(units);
    }

    expect(where()).to.eql(['15,9']);
    expect(units.map((unit) => unit.destroyed())).to.eql([false, true, false]);
  });

  it('should not go for one that no road could join to the capital', async (): Promise<void> => {
    const { act, errand, workers } = await withWine(islands);

    workers(5, 5);
    expect(act(workers(9, 3))).to.equal(false);
    expect(errand()).to.equal(null);
  });

  it('should give up where the only road is through an enemy’s land', async (): Promise<void> => {
    const { addCity, enemy, errand, turn, where, workers } = await withWine({
        cities: [
          [2, 5],
          [3, 13],
          [9, 13],
        ],
        terrain: (x: number, y: number): typeof Grassland =>
          (y >= 4 && y <= 6 && x >= 1 && x <= 12) ||
          (y >= 12 && y <= 16 && x <= 12)
            ? Grassland
            : (Coast as any),
      }),
      units = [workers(2, 4)];

    workers(2, 5);
    addCity(enemy, 6, 5);
    turn(units);
    expect(errand()).to.equal('9,5');

    let turns = 1;

    for (; turns < TRIED_FOR && errand() !== null; turns++) {
      turn(units);
    }

    // There once and back.
    expect(turns).to.be.below(TRIED_FOR / 2 + 5);
    expect(where()).to.eql([]);
  });

  it('should go for the nearest of those they know of, but for one their borders will reach', async (): Promise<void> => {
    const { act, errand, workers } = await withWine({
      wine: [
        [9, 10],
        [5, 5],
        [8, 6],
      ],
    });

    workers(3, 5);
    expect(act(workers(3, 5))).to.equal(true);
    expect(errand()).to.equal('8,6');

    const unknown = await withWine({ wine: [] });

    unknown.game.terrainFeatures.register(new Wine(unknown.at(9, 5).terrain()));
    unknown.workers(3, 5);
    expect(unknown.act(unknown.workers(3, 5))).to.equal(false);
  });

  it('should be tried for no longer than it takes, and for no longer than they live', async (): Promise<void> => {
    const { act, errand, game, workers } = await withWine(),
      [first, second] = [workers(3, 5), workers(3, 5)];

    workers(3, 5);
    expect(act(first)).to.equal(true);
    first.destroy();
    expect(act(second)).to.equal(false);
    expect(errand()).to.equal(null);

    for (let i = 0; i < LOOKED_FOR_EVERY; i++) {
      game.turn.increment();
    }

    // Nothing was wrong with the site.
    expect(act(second)).to.equal(true);

    for (let i = 0; i <= TRIED_FOR; i++) {
      expect(errand()).to.equal('9,5');
      game.turn.increment();
    }

    expect(second.busy() === null).to.equal(false);
    act(workers(3, 5));
    expect(errand()).to.equal(null);
    // They don't go on with the road.
    expect(second.busy() === null).to.equal(true);
  });
});
