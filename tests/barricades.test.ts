import { Barricade, Fortress } from '../world/TileImprovements';
import { Cavalry, Spearman, Warrior, Workers } from '../unit/Units';
import { ActiveUnit } from '@civ-clone/library-unit/PlayerActions';
import Barricades from '../computer-player/Strategies/Barricades';
import BasePathFinder from '@civ-clone/simple-world-path/BasePathFinder';
import { Client } from '@civ-clone/core-client/Client';
import Errands from '../computer-player/lib/Errands';
import { Move } from '../unit/Actions';
import Colony from '../colonies/Colony';
import { Construction } from '../science/Advances';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { expect } from 'chai';
import registerGoTo from '@civ-clone/base-unit-action-goto/registerRules';
import { setUp } from './lib/game';

describe('barricades on computer players’ colonies', function (): void {
  this.timeout(20000);

  /** A city with `count` workers, and a colony with a guard, or not. */
  const withColony = async ({
    count = 2,
    guarded = true,
    known = true,
  } = {}) => {
    const setting = await setUp(),
      { game, player, at, addCity } = setting,
      strategy = game.strategies
        .entries()
        .find((one): one is Barricades => one instanceof Barricades)!;

    addCity(player, 3, 5, 3);
    registerGoTo(game);
    game.pathFinders.register(BasePathFinder);
    game.tileImprovements.register(new Colony(at(7, 5), player, game.rules));

    if (guarded) {
      new Spearman(null, player, at(7, 5), game.rules);
    }

    if (known) {
      game.playerResearch.getByPlayer(player).addAdvance(Construction);
    }

    const workers = Array.from(
        { length: count },
        () => new Workers(null, player, at(3, 5), game.rules)
      ),
      act = (unit: Workers): boolean => {
        const action = new ActiveUnit(player, unit);

        return strategy.handles(action) && strategy.attempt(action);
      },
      turn = (): void => {
        game.turn.increment();
        game.rules.process(TurnStart, player);
      };

    return {
      ...setting,
      act,
      turn,
      work: (turns: number): void => {
        for (let i = 0; i < turns; i++) {
          // (those with no moves left aren't asked)
          workers.forEach(
            (unit) =>
              unit.busy() === null && unit.moves().value() > 0 && act(unit)
          );
          turn();
        }
      },
      workers,
      works: (): string[] =>
        game.tileImprovements
          .getByTile(at(7, 5))
          .filter(
            (work) => work instanceof Barricade || work instanceof Fortress
          )
          .map((work) => work.constructor.name),
    };
  };

  it('should be built on a Fortress, by one of their workers, who are free again after', async (): Promise<void> => {
    const { act, at, game, work, workers, works } = await withColony();

    work(60);
    expect(works()).to.include('Barricade');
    expect(
      game.tileImprovements
        .getByTile(at(7, 5))
        .some((improvement) => improvement instanceof Colony)
    ).to.equal(true);
    expect(workers.map((unit) => unit.destroyed())).to.eql([false, false]);
    // The other stayed for the city.
    expect(workers.filter((unit) => unit.tile() === at(3, 5)).length).to.equal(
      1
    );
    expect(workers.map((unit) => unit.busy() === null && act(unit))).to.eql([
      false,
      false,
    ]);
  });

  it('should be only where a guard is, for those who know how and can spare somebody', async (): Promise<void> => {
    for (const how of [{ guarded: false }, { known: false }, { count: 1 }]) {
      const { act, workers } = await withColony(how);

      expect(act(workers[0]), Object.keys(how)[0]).to.equal(false);
    }

    const person = await withColony();

    person.game.clients.register(new Client(person.player));
    expect(person.act(person.workers[0])).to.equal(false);
  });

  it('should be left when the guard is gone, or an enemy comes', async (): Promise<void> => {
    for (const lose of [true, false]) {
      const { act, at, enemy, game, turn, workers } = await withColony(),
        [first] = workers;

      expect(act(first)).to.equal(true);

      if (lose) {
        game.units.getByTile(at(7, 5)).forEach((unit) => unit.destroy());
      } else {
        new Warrior(null, enemy, at(8, 5), game.rules);
      }

      turn();
      expect(act(workers[1])).to.equal(false);
      expect(first.busy()).to.equal(null);
    }
  });

  it('should be on the nearest of their own colonies on the same land', async (): Promise<void> => {
    const { act, addPlayer, at, game, player, turn, workers } =
        await withColony(),
      [first] = workers,
      other = addPlayer(),
      // Nearer, but another's; and one of their own, further away.
      colonyOf = (owner: typeof player, x: number, y: number): void => {
        game.tileImprovements.register(new Colony(at(x, y), owner, game.rules));
        // Theirs stands on another's too, where it guards nothing of theirs.
        new Spearman(null, player, at(x, y), game.rules);
      };

    // Registered before theirs at (7, 5), so that order alone doesn't choose.
    game.tileImprovements
      .getByTile(at(7, 5))
      .forEach((work) => game.tileImprovements.unregister(work));
    colonyOf(player, 3, 13);
    colonyOf(player, 7, 5);
    colonyOf(other, 5, 5);

    expect(act(first)).to.equal(true);

    for (let i = 0; i < 12 && first.tile() !== at(7, 5); i++) {
      turn();

      if (first.busy() === null) {
        act(first);
      }
    }

    expect([first.tile().x(), first.tile().y()]).to.eql([7, 5]);
  });

  it('should wait for the other errands', async (): Promise<void> => {
    const { game } = await withColony(),
      names = game.strategies
        .entries()
        .filter((strategy) => strategy instanceof Errands)
        .map((strategy) => strategy.constructor.name);

    expect(names.length).to.equal(3);
    expect(names[2]).to.equal('Barricades');
  });

  it('should stop an enemy’s land units on a colony, though its land is nobody’s', async (): Promise<void> => {
    for (const works of [true, false]) {
      const { at, enemy, game } = await withColony({ guarded: false }),
        rider = new Cavalry(null, enemy, at(8, 5), game.rules);

      if (works) {
        new Fortress(at(7, 5), game.rules);
        new Barricade(at(7, 5), game.rules);
      }

      rider.moves().set(3);
      rider.action(
        rider.actions(at(7, 5)).find((action) => action instanceof Move)!
      );
      expect([rider.tile().x(), rider.moves().value() > 0]).to.eql([7, !works]);
    }
  });
});
