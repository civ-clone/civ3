import { FOR_UNITS, overBudget } from '../computer-player/lib/budget';
import { Spearman, Swordman, Workers } from '../unit/Units';
import { unitGold, unitUpkeep } from '../treasury/lib/unitUpkeep';
import BuildWeight from '@civ-clone/base-leader-personality/Rules/Player/BuildWeight';
import Client from '@civ-clone/core-client/Client';
import { Contact } from '../diplomacy/Interactions';
import { LET_GO } from '../computer-player/Rules/Player/budget';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { declareWar } from '../diplomacy/lib/declareWar';
import { dependenciesOf } from '../diplomacy/registerRules';
import { expect } from 'chai';
import { goldOf } from '@civ-clone/base-unit-action-upgrade/lib/gold';
import { setUp } from './lib/game';

describe('what a computer player’s units may cost it', function (): void {
  this.timeout(20000);

  // One at peace, with a town of 5 and `guards` and `fighters` in it, each past the free ones costing 1 gold a turn.
  const start = async (guards: number, fighters: number = 0) => {
    const setting = await setUp(),
      { game, addCity, addPlayer, enemy } = setting,
      player = addPlayer(),
      city = addCity(player, 5, 15, 5),
      add = (UnitType: any, count: number): void =>
        Array.from({ length: count }).forEach(() => {
          new UnitType(city, player, city.tile(), game.rules);
        });

    game.interactions.register(new Contact(player, enemy, game.rules));
    // Whoever has no gold left loses units all the same, by the rules.
    goldOf(game.playerTreasuries, player)!.add(1000);
    add(Spearman, guards);
    add(Swordman, fighters);

    return {
      ...setting,
      add,
      player,
      // How many of each it has, once its next turn has started.
      left: (): number[] => {
        game.rules.process(TurnStart, player);

        return [Spearman, Swordman, Workers].map(
          (UnitType) =>
            game.units
              .getByPlayer(player)
              .filter((unit: Unit) => unit instanceof UnitType).length
        );
      },
      weight: (UnitType: any): number =>
        game.rules
          .process(BuildWeight, player, UnitType)
          .reduce((total: number, weight: number) => total * weight, 1),
      paid: (): number => unitGold(unitUpkeep(player, game)),
      citizens: 5,
    };
  };

  it('is a part of a gold piece for each citizen, and twice that in a war', async (): Promise<void> => {
    const { citizens, enemy, game, paid, player } = await start(12);

    expect(paid()).above(0);
    expect(overBudget(player, game)).equal(paid() - citizens * FOR_UNITS);
    declareWar(dependenciesOf(game), enemy, player);
    expect(overBudget(player, game)).equal(paid() - citizens * FOR_UNITS * 2);
  });

  it('has it make no more to fight with once they cost more, and Workers still', async (): Promise<void> => {
    const poor = await start(12),
      rich = await start(3);

    expect(overBudget(rich.player, rich.game)).most(0);
    expect(poor.weight(Swordman)).equal(0);
    expect(rich.weight(Swordman)).above(0);
    expect(poor.weight(Workers)).above(0);
  });

  it('has it let a few go each turn, the cheapest first, until it can afford them', async (): Promise<void> => {
    const { add, game, left, player } = await start(12, 2);

    add(Workers, 2);

    const [guards, fighters, workers] = left();

    expect([guards, fighters, workers]).eql([12 - LET_GO, 2, 2]);

    Array.from({ length: 10 }).forEach(() => left());
    expect(overBudget(player, game)).most(0);

    const settled = left();

    expect(settled[0]).least(2);
    expect(settled[2]).equal(2);
    expect(left()).eql(settled);
  });

  it('keeps whoever attacks best while there’s a war on', async (): Promise<void> => {
    const { enemy, game, left, player } = await start(2, 12);

    declareWar(dependenciesOf(game), enemy, player);
    expect(overBudget(player, game)).above(0);
    expect(left()).eql([2, 12, 0]);
  });

  it('is a person’s own affair', async (): Promise<void> => {
    const { game, left, player } = await start(12);

    game.clients.register(new Client(player as Player));
    expect(left()[0]).equal(12);
  });
});
