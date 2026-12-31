import { Horseman, Settlers, Spearman, Swordman } from '../unit/Units';
import ColonyGuards, {
  ON_THE_WAY_FOR,
} from '../computer-player/Strategies/ColonyGuards';
import { isGuard } from '../computer-player/lib/garrison';
import { ActiveUnit } from '@civ-clone/library-unit/PlayerActions';
import BasePathFinder from '@civ-clone/simple-world-path/BasePathFinder';
import { Client } from '@civ-clone/core-client/Client';
import Colony from '../colonies/Colony';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { expect } from 'chai';
import registerGoTo from '@civ-clone/base-unit-action-goto/registerRules';
import { setUp } from './lib/game';

describe('guards for computer players’ colonies', function (): void {
  this.timeout(20000);

  /** A city with three to guard it, and colonies. */
  const withColonies = async (
    colonies: [number, number][] = [[7, 5]],
    guards = 3
  ) => {
    const setting = await setUp(),
      { game, player, at, addCity } = setting;

    addCity(player, 3, 5, 3);
    registerGoTo(game);
    game.pathFinders.register(BasePathFinder);

    const strategy = new ColonyGuards(game),
      settle = (x: number, y: number, owner: Player = player): void => {
        game.tileImprovements.register(new Colony(at(x, y), owner, game.rules));
      };

    colonies.forEach(([x, y]) => settle(x, y));

    return {
      ...setting,
      act: (unit: Unit): boolean => {
        const action = new ActiveUnit(player, unit);

        return strategy.handles(action) && strategy.attempt(action);
      },
      settle,
      turn: (): void => {
        game.turn.increment();
        game.rules.process(TurnStart, player);
      },
      units: Array.from(
        { length: guards },
        () => new Spearman(null, player, at(3, 5), game.rules)
      ),
      where: (unit: Unit): string => `${unit.tile().x()},${unit.tile().y()}`,
    };
  };

  it('should be sent one, who stays', async (): Promise<void> => {
    const { act, turn, units, where } = await withColonies(),
      [first, second] = units;

    expect(act(first)).to.equal(true);
    // One at a time, and a city keeps the others.
    expect(act(second)).to.equal(false);

    for (let i = 0; i < 12 && where(first) !== '7,5'; i++) {
      turn();

      if (first.busy() === null && where(first) !== '7,5') {
        act(first);
      }
    }

    expect(where(first)).to.equal('7,5');
    first.activate();
    first.moves().set(1);
    expect(act(first)).to.equal(true);
    expect(first.active()).to.equal(false);
    expect(where(first)).to.equal('7,5');
    // It has the one it needs.
    expect(act(second)).to.equal(false);
  });

  it('should be only for their own, where a city can spare one', async (): Promise<void> => {
    const few = await withColonies([[7, 5]], 2);

    expect(few.act(few.units[0])).to.equal(false);

    const theirs = await withColonies([]);

    theirs.settle(7, 5, theirs.enemy);
    expect(theirs.act(theirs.units[0])).to.equal(false);

    const far = await withColonies([[13, 15]]);

    expect(far.act(far.units[0])).to.equal(false);

    const oversea = await withColonies([[17, 5]]);

    expect(oversea.act(oversea.units[0])).to.equal(false);
  });

  it('should be somebody to hold it, sent by the computer', async (): Promise<void> => {
    const { act, at, game, player, units } = await withColonies(),
      unitOf = (Type: any): Unit =>
        new Type(null, player, at(3, 5), game.rules);

    expect(
      [Spearman, Swordman, Horseman, Settlers].map((Type) =>
        isGuard(unitOf(Type))
      )
    ).to.deep.equal([true, false, false, false]);

    class Human extends Client {}

    game.clients.register(new Human(player));
    expect(act(units[0])).to.equal(false);
  });

  it('should come before anything else a unit in a city is told', async (): Promise<void> => {
    const { game, player, units } = await withColonies(),
      [first] = game.strategies.ordered(new ActiveUnit(player, units[0]));

    expect(first.constructor.name).to.equal('ColonyGuards');
  });

  it('should not leave a city that is attacked, nor mind whose else is at the colony', async (): Promise<void> => {
    const { act, addPlayer, at, enemy, game, units } = await withColonies(),
      attacker = new Swordman(null, enemy, at(4, 5), game.rules);

    expect(act(units[0])).to.equal(false);
    attacker.destroy();
    new Spearman(null, addPlayer(), at(7, 5), game.rules);
    expect(act(units[0])).to.equal(true);
  });

  it('should be called off with the last colony, and sent afresh to the next', async (): Promise<void> => {
    const { act, at, game, settle, units } = await withColonies([[7, 5]], 4),
      [first, second, third] = units;

    expect(act(first)).to.equal(true);
    game.tileImprovements.unregister(
      ...game.tileImprovements.getByTile(at(7, 5))
    );
    game.turn.increment();
    expect(act(second)).to.equal(false);
    expect(first.busy()).to.equal(null);

    for (let i = 0; i <= ON_THE_WAY_FOR; i++) {
      game.turn.increment();
    }

    settle(7, 5);
    expect(act(third)).to.equal(true);
  });

  it('should be given up for a while when they never get there', async (): Promise<void> => {
    const { act, game, turn, units } = await withColonies([[7, 5]], 4),
      [first, second] = units;

    expect(act(first)).to.equal(true);

    for (let i = 0; i <= ON_THE_WAY_FOR; i++) {
      game.turn.increment();
    }

    expect(act(second)).to.equal(false);

    for (let i = 0; i <= ON_THE_WAY_FOR; i++) {
      game.turn.increment();
    }

    turn();
    expect(act(second)).to.equal(true);
  });

  it('should be sent another once the first is lost, or not at all once the colony is', async (): Promise<void> => {
    const { act, at, game, settle, units } = await withColonies(),
      [first, second, third] = units;

    act(first);
    first.destroy();
    new Spearman(null, first.player(), at(3, 5), game.rules);
    expect(act(second)).to.equal(true);
    game.tileImprovements.unregister(
      ...game.tileImprovements.getByTile(at(7, 5))
    );
    settle(7, 8);
    game.turn.increment();
    new Spearman(null, first.player(), at(3, 5), game.rules);
    expect(act(third)).to.equal(true);
    expect(second.busy()).to.equal(null);
  });
});
