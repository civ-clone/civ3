import { Granary, Marketplace } from '../city-improvement/CityImprovements';
import Client from '@civ-clone/core-client/Client';
import { Gold } from '../city/Yields';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { Warrior } from '../unit/Units';
import { expect } from 'chai';
import { setUp } from './lib/game';

describe('what units cost to keep', function (): void {
  this.timeout(20000);

  /** Thirty units and an empty treasury, with a Granary, and a Marketplace, which brings gold in. */
  const broke = async (human: boolean, told: Unit[] = []) => {
    const setting = await setUp(),
      { game, player, addCity } = setting,
      city = addCity(player, 5, 5),
      units = Array.from(
        { length: 30 },
        () => new Warrior(city, player, city.tile(), game.rules)
      ),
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

  it('should cost a computer player one and then the other', async (): Promise<void> => {
    const pay = await broke(false),
      after = [pay(), pay()];

    expect(after[1]).to.deep.equal([true, false, 29]);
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
