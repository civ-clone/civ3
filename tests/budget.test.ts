import {
  FOR_UNITS,
  overBudget,
  spareUnits,
} from '../computer-player/lib/budget';
import { Feudalism } from '../science/Advances';
import {
  Archer,
  ArmyUnit,
  Bomber,
  Cannon,
  Dromon,
  Pikeman,
  Spearman,
  Swordman,
  Transport,
  Workers,
} from '../unit/Units';
import { unitGold, unitUpkeep } from '../treasury/lib/unitUpkeep';
import BuildWeight from '@civ-clone/base-leader-personality/Rules/Player/BuildWeight';
import Client from '@civ-clone/core-client/Client';
import { Contact } from '../diplomacy/Interactions';
import { LET_GO } from '../computer-player/Rules/Player/budget';
import Player from '@civ-clone/core-player/Player';
import Stowed from '@civ-clone/base-unit-action-embark/Busy/Stowed';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { declareWar } from '../diplomacy/lib/declareWar';
import { dependenciesOf } from '../diplomacy/registerRules';
import { expect } from 'chai';
import { foreigners } from '../culture/Foreigners';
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
      city,
      player,
      // Those it could do without, by name, and all it has of a kind.
      spare: (): string[] =>
        spareUnits(player, game).map((unit) => unit.constructor.name),
      all: (UnitType: any): Unit[] =>
        game.units
          .getByPlayer(player)
          .filter((unit: Unit) => unit instanceof UnitType),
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

  it('lets nobody go who is aboard a ship, nor counts them as guards who stay', async (): Promise<void> => {
    const { all, game, spare } = await start(4, 1);

    expect(spare()).eql([
      'Spearman',
      'Spearman',
      'Spearman',
      'Spearman',
      'Swordman',
    ]);
    [...all(Swordman), ...all(Spearman).slice(1)].forEach((unit) =>
      unit.setBusy(new Stowed())
    );
    expect(spare()).eql([]);
  });

  it('lets ships, guns and aircraft go at peace, but no ship with anybody aboard', async (): Promise<void> => {
    const { add, all, enemy, game, player, spare } = await start(3);

    add(Cannon, 1);
    add(Bomber, 1);
    add(Dromon, 1);
    add(Transport, 1);

    // A Transport isn't for war.
    expect(spare()).to.have.members([
      'Spearman',
      'Spearman',
      'Spearman',
      'Cannon',
      'Bomber',
      'Dromon',
    ]);

    Object.assign(all(Dromon)[0], { hasCargo: () => true });
    expect(spare()).to.not.include('Dromon');

    declareWar(dependenciesOf(game), player, enemy);
    expect(spare()).to.not.include('Bomber');
  });

  it('lets nobody go from a city that resists', async (): Promise<void> => {
    const { city, enemy, game, spare } = await start(4),
      people = game.extension(foreigners).forPlayer(city, enemy);

    people.setCitizens(2);
    people.setResisting(1);
    expect(spare()).eql([]);
    people.setResisting(0);
    expect(spare()).lengthOf(4);
  });

  it('lets those go first there’s better than, and an army never', async (): Promise<void> => {
    const { add, game, player, spare } = await start(0, 1);

    add(Pikeman, 3);
    add(Archer, 1);
    add(ArmyUnit, 1);
    expect(spare()[0]).equal('Archer');

    // Once it can make Medieval Infantry, whoever has a sword is out of date.
    game.playerResearch.getByPlayer(player).addAdvance(Feudalism);
    expect(spare()[0]).equal('Swordman');
    expect(spare()).not.include('ArmyUnit');
  });

  it('has the next go where the first has no moves left', async (): Promise<void> => {
    const { all, left, spare } = await start(12);

    all(Spearman)[0].moves().set(0);
    expect(spare()).lengthOf(12);
    expect(left()[0]).equal(12 - LET_GO);
  });

  it('is a person’s own affair', async (): Promise<void> => {
    const { game, left, player } = await start(12);

    game.clients.register(new Client(player as Player));
    expect(left()[0]).equal(12);
  });
});
