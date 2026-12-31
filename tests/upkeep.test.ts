import { Granary, Marketplace } from '../city-improvement/CityImprovements';
import Client from '@civ-clone/core-client/Client';
import { Gold } from '../city/Yields';
import { Defence } from '@civ-clone/core-unit/Yields';
import { Land } from '../unit/Types';
import NonCombatant from '@civ-clone/base-unit-trait-non-combatant/NonCombatant';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import {
  Archer,
  Bomber,
  Cannon,
  Cavalry,
  Galleon,
  Musketman,
  Settlers,
  Spearman,
  Warrior,
  Workers,
} from '../unit/Units';
import { expect } from 'chai';
import { setUp } from './lib/game';
import unitUpkeep from '../treasury/lib/unitUpkeep';

class Pilgrim extends Land {}

describe('what units cost to keep', function (): void {
  this.timeout(20000);

  /**
   * Thirty units and an empty treasury, with a Granary, and a Marketplace, which brings gold in. They're Warriors in the
   *  city, unless `unitAt` says what the one at an index is and where.
   */
  const broke = async (
    human: boolean,
    told: Unit[] = [],
    unitAt: (index: number) => [typeof Unit, number, number] = () => [
      Warrior,
      5,
      5,
    ],
    begin: (units: Unit[]) => void = () => {}
  ) => {
    const setting = await setUp(),
      { game, player, addCity, at } = setting,
      city = addCity(player, 5, 5),
      units = Array.from({ length: 30 }, (_, index) => {
        const [UnitType, x, y] = unitAt(index);

        return new UnitType(city, player, at(x, y), game.rules);
      }),
      [market, granary] = [Marketplace, Granary].map((Building: any) => {
        const building = new Building(city, game.rules);

        if (!game.cityImprovements.entries().includes(building)) {
          game.cityImprovements.register(building);
        }

        return building;
      }),
      treasury = game.playerTreasuries.getByPlayerAndType(player, Gold),
      rule = game.rules
        .get(TurnStart)
        .find(
          (each) => each.id() === 'civ3-treasury:player/turn-start/unit-upkeep'
        )!,
      /** What is left of the Marketplace, the Granary and the units, after another turn without gold. */
      pay = (): [boolean, boolean, number] => {
        treasury.set(0);
        rule.process(player);
        game.turn.increment();

        return [
          game.cityImprovements.getByCity(city).includes(market),
          game.cityImprovements.getByCity(city).includes(granary),
          units.filter((unit) => !unit.destroyed()).length,
        ];
      };

    begin(units);

    game.engine.on('unit:unpaid', (unit: Unit): void => {
      told.push(unit);
    });

    if (human) {
      class Person extends Client {
        human = (): boolean => true;
      }

      game.clients.register(new Person(player));
    }

    return pay;
  };

  it('should cost a person a building before any unit, but none that brings gold in', async (): Promise<void> => {
    const pay = await broke(true);

    expect(pay()).to.deep.equal([true, false, 30]);
    expect(pay()).to.deep.equal([true, false, 29]);
  });

  it('should cost a computer player the units it can spare before any building', async (): Promise<void> => {
    const pay = await broke(false);

    expect([pay(), pay(), pay()]).to.deep.equal([
      [true, true, 29],
      [true, true, 28],
      [true, true, 27],
    ]);
  });

  it('should cost a computer player with none to spare one and then the other', async (): Promise<void> => {
    // Each by itself.
    const pay = await broke(false, [], (index) => [
      Warrior,
      index % 10,
      7 + Math.floor(index / 10),
    ]);

    pay();
    expect(pay()).to.deep.equal([true, false, 29]);
  });

  it('should cost whoever fights before the Workers, and last those that hold a tile by themselves', async (): Promise<void> => {
    const told: Unit[] = [],
      // The cheapest of all are Workers; one Spearman and one Archer are together, and one Warrior is alone.
      pay = await broke(true, told, (index) =>
        index === 0
          ? [Spearman, 8, 8]
          : index === 1
          ? [Archer, 8, 8]
          : index === 2
          ? [Warrior, 2, 2]
          : [Workers, 5, 5]
      );

    // A building goes first.
    Array.from({ length: 5 }, pay);
    expect(told.map((unit) => unit.constructor.name)).to.deep.equal([
      'Archer',
      'Warrior',
      'Spearman',
      'Workers',
    ]);
  });

  it('should cost guns as it does whoever else fights, and leave them somebody to guard them', async (): Promise<void> => {
    const told: Unit[] = [],
      pay = await broke(true, told, (index) => [
        index === 0 ? Musketman : index < 3 ? Cannon : Workers,
        5,
        5,
      ]);

    // A building goes first.
    Array.from({ length: 5 }, pay);
    expect(told.map((unit) => unit.constructor.name)).to.deep.equal([
      'Cannon',
      'Cannon',
      'Musketman',
      'Workers',
    ]);
  });

  it('should not leave a city to an aircraft', async (): Promise<void> => {
    const told: Unit[] = [],
      pay = await broke(true, told, (index) => [
        [Spearman, Bomber, Warrior][index] ?? Workers,
        index === 2 ? 2 : 5,
        5,
      ]);

    // The Bomber is spare while the Spearman is there, though it cost more than either of the others.
    Array.from({ length: 2 }, pay);
    expect(told.map((unit) => unit.constructor.name)).to.deep.equal(['Bomber']);
  });

  it('should not cost a ship while there’s anybody aboard', async (): Promise<void> => {
    const told: Unit[] = [];
    let ship: Unit;

    // Sea is from the fifteenth column. The ship cost less than either of the others.
    const pay = await broke(
      true,
      told,
      (index) => [
        [Galleon, Cavalry, Settlers][index] ?? Workers,
        index < 3 ? 16 : 5,
        5,
      ],
      (units) => {
        ship = units[0];
        units.slice(1, 3).forEach((unit) => (ship as any).stow(unit));
      }
    );

    // A building goes first, and then the Cavalry, whom the ship defends, and Workers from then on.
    Array.from({ length: 4 }, pay);
    expect(told.map((unit) => unit.constructor.name)).to.deep.equal([
      'Cavalry',
      'Workers',
      'Workers',
    ]);
    expect(ship!.destroyed()).to.equal(false);
  });

  it('should not leave a city to somebody who doesn’t fight', async (): Promise<void> => {
    const told: Unit[] = [],
      pay = await broke(
        true,
        told,
        (index) => [
          [Musketman, Pilgrim, Spearman][index] ?? Workers,
          index < 2 ? 2 : 5,
          5,
        ],
        // A traveller who can defend themself.
        ([, pilgrim]) =>
          Object.assign(pilgrim, {
            defence: () => new Defence(1),
            hasTrait: (Trait: unknown) => Trait === NonCombatant,
          })
      );

    // The Musketman could be spared if the Pilgrim held the tile, and the Spearman, who cost less, holds the city.
    Array.from({ length: 2 }, pay);
    expect(told.map((unit) => unit.constructor.name)).to.deep.equal([
      'Spearman',
    ]);
  });

  it('should charge nothing for an add-on’s units, which the rules don’t list', async (): Promise<void> => {
    const { addCity, game, player } = await setUp(),
      owed = (): number => unitUpkeep(player, game).paidFor.length;

    addCity(player, 5, 5, 1);

    const before = owed();

    new Pilgrim(null, player, game.cities.entries()[0].tile(), game.rules);
    expect(owed()).to.equal(before);
    new Warrior(null, player, game.cities.entries()[0].tile(), game.rules);
    expect(owed()).to.equal(before + 1);
  });

  it('should say which unit went, by itself, as no city keeps it', async (): Promise<void> => {
    const told: Unit[] = [],
      pay = await broke(true, told);

    pay();
    expect(told).to.have.length(0);
    pay();
    expect(told.map((unit) => unit.destroyed())).to.deep.equal([true]);
  });
});
