import { Client } from '@civ-clone/core-client/Client';
import UnitNationality from '../unit/UnitNationality';
import { warWeariness } from '../war-weariness/WarWeariness';
import {
  Horseman,
  Catapult,
  MilitaryLeader,
  Scout,
  Settlers,
  Spearman,
  Swordman,
  Workers,
} from '../unit/Units';
import { setUp } from './lib/game';
import { isForeign, nationOf } from '../unit/lib/nationOf';
import { Barricade } from '../world/TileImprovements';
import { Contact } from '../diplomacy/Interactions';
import City from '@civ-clone/core-city/City';
import { JoinCity } from '../unit/Actions';
import { Mathematics } from '../science/Advances';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

import { atWar } from '../diplomacy/lib/standing';
import { dependenciesOf } from '../diplomacy/registerRules';
import { expect } from 'chai';
import { foreigners } from '../culture/Foreigners';
import { declareWar, makePeace } from '../diplomacy/lib/declareWar';
import { unitUpkeep } from '../treasury/lib/unitUpkeep';
import { workerSpeed } from '../unit/Rules/Unit/movementCost';

class Person extends Client {}

describe('capturing units', function (): void {
  this.timeout(20000);

  const start = async () => {
    const setting = await setUp(),
      { game, player, enemy, at, addCity } = setting,
      heard: any[] = [];

    addCity(player, 1, 1);
    addCity(enemy, 12, 18);
    game.engine.on('units:captured', (by: Unit, haul: any) =>
      heard.push([haul.from, haul.captured, haul.destroyed])
    );

    return {
      ...setting,
      heard,
      place: (UnitType: any, owner: Player, tile: Tile): Unit =>
        new UnitType(null, owner, tile, game.rules),
      on: (tile: Tile): [string, boolean, number][] =>
        game.units
          .getByTile(tile)
          .map((unit): [string, boolean, number] => [
            unit.constructor.name,
            unit.player() === player,
            unit.moves().value(),
          ]),
      names: (unit: Unit, tile: Tile): string[] =>
        unit.actions(tile).map((action) => action.constructor.name),
      order: (unit: Unit, name: string, tile: Tile): void =>
        unit.action(
          unit.actions(tile).find((action) => action.constructor.name === name)!
        ),
      home: at(5, 5),
      away: at(6, 5),
    };
  };

  it('should have all who can’t defend themselves, and walk in among them', async (): Promise<void> => {
    const { away, enemy, game, heard, home, on, order, place, player } =
        await start(),
      soldier = place(Swordman, player, home),
      workers = place(Workers, enemy, away);

    place(Settlers, enemy, away);
    place(Scout, enemy, away);
    place(Catapult, enemy, away);
    place(MilitaryLeader, enemy, away);
    order(soldier, 'Attack', away);

    expect(soldier.tile() === away).to.equal(true);
    expect(soldier.damage()).to.equal(0);
    // Nobody here knows how to use a Catapult, and a leader is lost.
    expect(on(away)).to.have.deep.members([
      ['Swordman', true, 0],
      ['Workers', true, 0],
      ['Workers', true, 0],
      ['Workers', true, 0],
      ['Scout', true, 0],
    ]);
    expect(workers.player() === player).to.equal(true);
    expect(nationOf(workers, game) === enemy).to.equal(true);
    expect(heard.length).to.equal(1);
    expect(heard[0][0] === enemy).to.equal(true);
    expect(heard[0].slice(1)).to.eql([
      ['Workers', 'Scout', 'Workers', 'Workers'],
      ['Catapult', 'MilitaryLeader'],
    ]);
  });

  it('should have guns once their use is known', async (): Promise<void> => {
    const { away, enemy, game, home, on, order, place, player } = await start(),
      soldier = place(Swordman, player, home);

    game.playerResearch.getByPlayer(player).addAdvance(Mathematics);
    place(Catapult, enemy, away);
    order(soldier, 'Attack', away);
    expect(on(away)).to.have.deep.members([
      ['Swordman', true, 0],
      ['Catapult', true, 0],
    ]);
  });

  it('should have to beat whoever defends them first', async (): Promise<void> => {
    const { away, enemy, home, order, place, player, roll } = await start(),
      soldier = place(Swordman, player, home),
      guard = place(Spearman, enemy, away),
      workers = place(Workers, enemy, away);

    roll(0);
    order(soldier, 'Attack', away);
    expect([guard.destroyed(), workers.destroyed()]).to.eql([true, false]);
    expect(workers.player() === enemy).to.equal(true);
    expect(soldier.tile() === home).to.equal(true);
  });

  it('should be done with a city, that holds nobody who can defend it', async (): Promise<void> => {
    const { addCity, at, enemy, home, names, on, order, place, player } =
        await start(),
      city: City = addCity(enemy, 6, 6, 3),
      soldier = place(Swordman, player, home);

    place(Workers, enemy, city.tile());
    expect(names(soldier, at(6, 6))).to.include('CaptureCity');
    expect(names(soldier, at(6, 6))).not.to.include('Attack');
    order(soldier, 'CaptureCity', at(6, 6));
    expect(city.player() === player).to.equal(true);
    expect(on(at(6, 6))).to.have.deep.members([
      ['Swordman', true, 0],
      ['Workers', true, 0],
    ]);
  });

  it('should end a peace, as any attack does', async (): Promise<void> => {
    const { away, enemy, game, home, names, on, order, place, player } =
        await start(),
      dependencies = dependenciesOf(game),
      soldier = place(Swordman, player, home);

    makePeace(dependencies, player, enemy);
    place(Workers, enemy, away);
    expect(atWar(dependencies, player, enemy)).to.equal(false);
    expect(names(soldier, away)).to.include('SneakAttack');
    order(soldier, 'SneakAttack', away);
    expect(atWar(dependencies, player, enemy)).to.equal(true);
    expect(on(away).every(([, ours]) => ours)).to.equal(true);
  });

  it('should have them work half as fast, for nothing, and join a city as what they were', async (): Promise<void> => {
    const { addCity, away, enemy, game, home, order, place, player } =
        await start(),
      own = place(Workers, player, home),
      soldier = place(Swordman, player, home),
      theirs = place(Workers, enemy, away),
      paid = (): number => unitUpkeep(player, game).paidFor.length;

    expect(paid()).to.equal(2);
    order(soldier, 'Attack', away);
    expect(paid()).to.equal(2);
    expect(workerSpeed(theirs, game)).to.equal(workerSpeed(own, game) / 2);

    const city = addCity(player, 6, 5, 2);

    theirs.moves().set(1);
    theirs.action(
      theirs.actions(away).find((action) => action instanceof JoinCity)!
    );
    expect(game.cityGrowth.getByCity(city).size()).to.equal(3);
    expect(game.extension(foreigners).of(city, enemy)?.citizens()).to.equal(1);
  });

  it('should set them free when their own people have them back', async (): Promise<void> => {
    const { at, away, enemy, game, home, order, place, player } = await start(),
      soldier = place(Swordman, player, home),
      workers = place(Workers, enemy, away);

    order(soldier, 'Attack', away);
    expect(isForeign(workers, game)).to.equal(true);
    soldier.destroy();

    const rescuer = place(Swordman, enemy, at(7, 5));

    order(rescuer, 'Attack', away);
    expect(workers.player() === enemy).to.equal(true);
    expect(isForeign(workers, game)).to.equal(false);
  });

  it('should stop at a Barricade all the same', async (): Promise<void> => {
    const { away, enemy, game, home, order, place, player } = await start(),
      rider = place(Horseman, player, home);

    game.tileImprovements.register(new Barricade(away, game.rules));
    place(Workers, enemy, away);
    order(rider, 'Attack', away);
    expect(rider.tile() === away).to.equal(true);
    expect(rider.moves().value()).to.equal(0);
  });

  it('should be at war with everybody who had somebody there', async (): Promise<void> => {
    const { addPlayer, away, enemy, game, home, on, order, place, player } =
        await start(),
      third = addPlayer(),
      dependencies = dependenciesOf(game),
      soldier = place(Swordman, player, home);

    game.interactions.register(new Contact(player, third, game.rules));
    makePeace(dependencies, player, enemy);
    makePeace(dependencies, player, third);
    place(Workers, enemy, away);
    place(Workers, third, away);
    order(soldier, 'SneakAttack', away);
    expect(on(away).length).to.equal(3);
    expect(on(away).every(([, ours]) => ours)).to.equal(true);
    expect(
      [enemy, third].map((other) => atWar(dependencies, player, other))
    ).to.eql([true, true]);
  });

  it('should not have a city taken with somebody there we’re at peace with', async (): Promise<void> => {
    const { addCity, addPlayer, at, enemy, game, home, names, place, player } =
        await start(),
      third = addPlayer(),
      soldier = place(Swordman, player, home);

    game.interactions.register(new Contact(player, third, game.rules));
    makePeace(dependenciesOf(game), player, third);
    addCity(enemy, 6, 6, 3);

    const guest = place(Workers, third, at(6, 6));

    expect(names(soldier, at(6, 6))).not.to.include('CaptureCity');
    guest.destroy();
    expect(names(soldier, at(6, 6))).to.include('CaptureCity');
  });

  it('should count nobody lost with their civilization among those captured', async (): Promise<void> => {
    const { addPlayer, away, game, heard, home, on, order, place, player } =
        await start(),
      third = addPlayer(),
      soldier = place(Swordman, player, home);

    game.interactions.register(new Contact(player, third, game.rules));
    declareWar(dependenciesOf(game), player, third);
    [Settlers, Workers, Scout].forEach((Type) => place(Type, third, away));
    order(soldier, 'Attack', away);
    expect(heard[0][1]).to.eql(['Workers', 'Scout', 'Workers', 'Workers']);
    expect(on(away).length).to.equal(5);
    expect(
      game.units.getByPlayer(player).filter((unit) => unit.destroyed()).length
    ).to.equal(0);
  });

  it('should weary the people they were taken from, and be known to a saved game', async (): Promise<void> => {
    const { away, enemy, game, home, order, place, player } = await start(),
      soldier = place(Swordman, player, home);

    game.clients.register(new Person(enemy));
    place(Workers, enemy, away);
    order(soldier, 'Attack', away);
    expect(
      game.extension(warWeariness).between(enemy, player).points()
    ).to.equal(1);
    expect(game.classes.get('UnitNationality')).to.equal(UnitNationality);
  });
});
