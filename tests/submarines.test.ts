import {
  Battleship,
  Destroyer,
  MissileCruiser,
  NuclearSubmarine,
  Privateer,
  Submarine,
  TacticalNuclear,
  Transport,
} from '../unit/Units';
import { Attack, GoTo } from '../unit/Actions';
import BasePathFinder from '@civ-clone/simple-world-path/BasePathFinder';
import Bombard from '../bombard/Bombard';
import CanBeWorked from '@civ-clone/core-city/Rules/CanBeWorked';
import { Contact } from '../diplomacy/Interactions';
import DetectsSubmerged from '@civ-clone/base-unit-trait-detects-submerged/DetectsSubmerged';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import { Move } from '@civ-clone/library-unit/Actions/Move';
import Submerged from '@civ-clone/base-unit-trait-submerged/Submerged';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import WorkedTile from '@civ-clone/core-city/WorkedTile';
import { bombardTargets, targetsOn } from '../bombard/lib/targets';
import { declareWar } from '../diplomacy/lib/declareWar';
import { dependenciesOf } from '../diplomacy/registerRules';
import { expect } from 'chai';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';
import { isDangerous } from '../computer-player/lib/danger';
import { nuclearTargets } from '../bombard/lib/nuclear';
import { setUp } from './lib/game';
import { unitTable } from '../unit/unitTable';

describe('submarines', function (): void {
  this.timeout(20000);

  it('should be what the game hides, and be found by what it says finds them', async (): Promise<void> => {
    const { game, player, at } = await setUp(),
      having = (trait: unknown): string[] =>
        unitTable
          .map(({ unit }) => unit)
          .filter((Type) =>
            new Type(null, player, at(16, 5), game.rules).hasTrait(trait as any)
          )
          .map(({ name }) => name)
          .sort();

    expect(having(Submerged)).to.deep.equal(['NuclearSubmarine', 'Submarine']);
    expect(having(DetectsSubmerged)).to.deep.equal([
      'Destroyer',
      'MissileCruiser',
      'NuclearSubmarine',
      'Submarine',
    ]);
  });

  it('should be seen at sea only by whoever has one of those with it in sight', async (): Promise<void> => {
    const { game, player, enemy, at, addCity } = await setUp(),
      put = (Type: any, owner: any, x: number, y: number): Unit =>
        new Type(null, owner, at(x, y), game.rules, game.transports),
      submarine = put(NuclearSubmarine, enemy, 17, 5),
      missile = put(TacticalNuclear, enemy, 17, 5),
      seen = (): boolean[] =>
        [submarine, missile].map((unit) => isSeenBy(unit, player, game.rules));

    (submarine as NuclearSubmarine).stow(missile);

    const battleship = put(Battleship, player, 17, 6);

    expect(seen()).to.deep.equal([false, false]);

    // At war, its guns and a missile find nothing there, though they see the tile.
    declareWar(dependenciesOf(game), player, enemy);

    const silo = put(TacticalNuclear, player, 16, 6),
      aimedAt = (): number[] => [
        bombardTargets(battleship, game).length,
        nuclearTargets(silo, game).length,
      ];

    expect(aimedAt()).to.deep.equal([0, 0]);

    const destroyer = put(Destroyer, player, 16, 5);

    expect(seen()).to.deep.equal([true, true]);
    expect(aimedAt()).to.deep.equal([1, 1]);
    destroyer.destroy();
    expect(seen()).to.deep.equal([false, false]);

    // Two tiles off, for the ship that sees as far.
    const sights = [Destroyer, MissileCruiser].map((Type) => {
      const ship = put(Type, player, 17, 7),
        [saw] = seen();

      ship.destroy();

      return saw;
    });

    expect(sights).to.deep.equal([false, true]);

    // In port it's there for anybody to see.
    const port = put(Submarine, enemy, 13, 12);

    expect(isSeenBy(port, player, game.rules)).to.equal(false);
    addCity(enemy, 13, 12);
    expect(isSeenBy(port, player, game.rules)).to.equal(true);
  });

  it('should leave no other sign while nobody has found one', async (): Promise<void> => {
    const { game, player, at, addCity, addPlayer } = await setUp(),
      // Somebody not met before.
      stranger = addPlayer(),
      put = (Type: any, owner: any, x: number, y: number): Unit =>
        new Type(null, owner, at(x, y), game.rules, game.transports),
      sail = (ship: Unit, x: number, y: number): void => {
        ship.moves().set(ship.movement().value());
        ship.action(
          ship.actions(at(x, y)).find((action) => action instanceof Move)!
        );
      },
      met = (): number =>
        game.interactions
          .getByPlayers(player, stranger)
          .filter((interaction) => interaction instanceof Contact).length,
      city = addCity(player, 13, 5),
      worked = (): boolean =>
        game.rules
          .process(CanBeWorked, at(14, 5), city)
          .every((may: boolean) => may);

    put(Submarine, stranger, 14, 5);
    expect(worked()).to.equal(true);

    // Beside it, one that can't find it, and then one that can.
    const [battleship, destroyer] = [Battleship, Destroyer].map((Type) =>
      put(Type, player, 16, 7)
    );

    sail(battleship, 15, 6);
    expect(met()).to.equal(0);
    sail(destroyer, 15, 6);
    // Found, and in nobody's way until there is a war.
    expect([met(), worked()]).to.deep.equal([1, true]);
    declareWar(dependenciesOf(game), player, stranger);
    expect(worked()).to.equal(false);
  });

  it('should slip past those it meets, and onto a tile a city works, until it is found', async (): Promise<void> => {
    const { game, player, at, addCity, addPlayer } = await setUp(),
      stranger = addPlayer(),
      put = (Type: any, owner: any, x: number, y: number): Unit =>
        new Type(null, owner, at(x, y), game.rules, game.transports),
      met = (): number =>
        game.interactions
          .getByPlayers(player, stranger)
          .filter((interaction) => interaction instanceof Contact).length,
      city = addCity(player, 13, 5, 3),
      works = (): boolean =>
        game.workedTiles
          .getByCity(city)
          .some((worked) => worked.tile() === at(14, 5)),
      submarine = put(Submarine, stranger, 16, 5),
      sail = (x: number): void => {
        submarine.moves().set(submarine.movement().value());
        submarine.action(
          submarine.actions(at(x, 5)).find((action) => action instanceof Move)!
        );
      };

    addCity(stranger, 3, 14);

    // Out of the way of what else a turn does, one tile alone.
    const work = (): void => {
      game.workedTiles
        .getByCity(city)
        .filter((worked) => worked.tile() !== city.tile())
        .forEach((worked) => game.workedTiles.unregister(worked));
      game.workedTiles.register(new WorkedTile(at(14, 5), city));
    };

    // Its rule alone, as a computer player moves its citizens about as its turn starts.
    const turns = (): void =>
      (
        game.rules.getById(
          'civ3-city:player/turn-start/release-occupied-worked-tiles'
        ) as TurnStart
      ).process(player);

    work();
    put(Battleship, player, 15, 7);
    sail(15);
    sail(14);
    expect([met(), works()]).to.deep.equal([0, true]);

    turns();
    expect(works()).to.equal(true);

    game.interactions.register(new Contact(player, stranger, game.rules));
    declareWar(dependenciesOf(game), player, stranger);
    turns();
    expect(works()).to.equal(true);

    put(Destroyer, player, 14, 6);
    turns();
    expect(works()).to.equal(false);

    // Coming in where it can be seen doing it.
    work();
    game.rules.process(
      Moved,
      submarine,
      new Move(at(15, 5), at(14, 5), submarine, game.rules)
    );
    expect(works()).to.equal(false);
  });

  it('should be passed over for what is seen with one, and by a shot once it is lost', async (): Promise<void> => {
    const { game, player, enemy, at, addCity } = await setUp(),
      put = (Type: any, owner: any, x: number, y: number): Unit =>
        new Type(null, owner, at(x, y), game.rules, game.transports),
      submarine = put(Submarine, enemy, 17, 5),
      transport = put(Transport, enemy, 17, 5),
      battleship = put(Battleship, player, 17, 6),
      aim = (): Unit[] =>
        targetsOn(battleship, at(17, 5), game).flatMap((targets) =>
          targets.flatMap((target) =>
            target.kind === 'unit' ? [target.unit] : []
          )
        );

    // So that they're still in the game once it has lost a ship.
    addCity(enemy, 3, 3);
    declareWar(dependenciesOf(game), player, enemy);
    expect(aim()[0] === transport).to.equal(true);

    const destroyer = put(Destroyer, player, 16, 5);

    expect(aim()[0] === submarine).to.equal(true);
    transport.destroy();
    battleship.moves().set(battleship.movement().value());

    const shot = battleship
      .actions(at(17, 5))
      .find((action) => action instanceof Bombard)!;

    destroyer.destroy();
    battleship.action(shot);
    expect([submarine.destroyed(), submarine.damage()]).to.deep.equal([
      false,
      0,
    ]);
  });

  it('should give nothing away by the orders beside it, and stop whoever runs into it', async (): Promise<void> => {
    const { game, player, enemy, at, addCity, addPlayer } = await setUp(),
      stranger = addPlayer(),
      put = (Type: any, owner: any, x: number, y: number): Unit =>
        new Type(null, owner, at(x, y), game.rules, game.transports),
      orders = (ship: Unit, x: number, y: number): string[] =>
        ship.actions(at(x, y)).map((action) => action.constructor.name),
      theirs = put(Submarine, enemy, 17, 5),
      nobodys = put(Submarine, stranger, 17, 9),
      ship = put(Battleship, player, 16, 6),
      other = put(Battleship, player, 16, 10),
      found: Unit[][] = [];

    addCity(enemy, 3, 3);
    addCity(stranger, 3, 14);
    game.interactions.register(new Contact(player, stranger, game.rules));
    game.engine.on('unit:found', (...units: Unit[]) => found.push(units));

    // At war and at peace.
    expect(orders(ship, 17, 5)).to.deep.equal(orders(ship, 16, 5));
    expect(orders(ship, 17, 5)).to.include('Move');
    expect(orders(other, 17, 9)).to.deep.equal(orders(other, 16, 9));
    expect(orders(other, 17, 9)).to.include('Move');
    // Its own player's ships know, and so do those they fight.
    expect(orders(theirs, 16, 6)).to.include('Attack');

    const run = (into: Unit, by: Unit): void => {
      const moves = by.moves().value(),
        from = by.tile();

      by.action(
        by.actions(into.tile()).find((action) => action instanceof Move)!
      );
      expect([by.tile() === from, by.moves().value() < moves]).to.deep.equal([
        true,
        true,
      ]);
      expect(into.destroyed() || by.destroyed()).to.equal(false);
    };

    run(theirs, ship);
    run(nobodys, other);
    expect(found).to.deep.equal([
      [theirs, ship],
      [nobodys, other],
    ]);
    expect(
      [theirs, nobodys].map((one) => isSeenBy(one, player, game.rules))
    ).to.deep.equal([true, true]);
    // Only by whoever ran into it.
    expect(isSeenBy(theirs, stranger, game.rules)).to.equal(false);

    expect(orders(ship, 17, 5)).to.include('Attack');
    expect(orders(ship, 17, 5)).to.not.include('Move');
    expect(orders(other, 17, 9)).to.include('SneakAttack');
    expect(orders(other, 17, 9)).to.not.include('Move');

    // Until it moves, even if it comes back.
    const sail = (x: number, y: number): void => {
      nobodys.moves().set(nobodys.movement().value());
      nobodys.action(
        nobodys.actions(at(x, y)).find((action) => action instanceof Move)!
      );
    };

    sail(18, 9);
    expect(isSeenBy(nobodys, player, game.rules)).to.equal(false);
    expect(orders(other, 17, 9)).to.include('Move');
    sail(17, 9);
    expect(isSeenBy(nobodys, player, game.rules)).to.equal(false);

    theirs.destroy();
    expect(
      game.strategyNotes.filter((note) => note.key().includes('found')).length
    ).to.equal(0);
  });

  it('should be left out of a fight with the ship it is under', async (): Promise<void> => {
    const { game, player, enemy, at, addCity } = await setUp(),
      put = (Type: any, owner: any, x: number, y: number): Unit =>
        new Type(null, owner, at(x, y), game.rules, game.transports),
      // It would stand up to an attack better.
      submarine = put(Submarine, enemy, 17, 5),
      transport = put(Transport, enemy, 17, 5),
      ship = put(Battleship, player, 16, 6);

    addCity(enemy, 3, 3);

    const attack = ship
      .actions(at(17, 5))
      .find((action) => action instanceof Attack)!;

    ship.action(attack);
    expect([submarine.destroyed(), submarine.damage()]).to.deep.equal([
      false,
      0,
    ]);
    expect(
      [transport, ship].some((one) => one.destroyed() || one.damage() > 0)
    ).to.equal(true);
  });

  it('should not worry a computer player who has not found it', async (): Promise<void> => {
    const { game, player, enemy, at } = await setUp(),
      put = (Type: any, owner: any, x: number, y: number): Unit =>
        new Type(null, owner, at(x, y), game.rules, game.transports);

    put(Submarine, enemy, 14, 5);
    expect(isDangerous(player, at(13, 5), game)).to.equal(false);
    put(Destroyer, player, 15, 5);
    expect(isDangerous(player, at(13, 5), game)).to.equal(true);
  });

  it('should end the journey of a ship that runs into it', async (): Promise<void> => {
    const { game, player, enemy, at, addCity } = await setUp(),
      put = (Type: any, owner: any, x: number, y: number): Unit =>
        new Type(null, owner, at(x, y), game.rules, game.transports);

    addCity(enemy, 3, 3);
    addCity(player, 3, 10);
    game.pathFinders.register(
      class extends BasePathFinder {
        constructor(unit: Unit, from: Tile, to: Tile) {
          super(unit, from, to, game.rules, game.cities, game.units);
        }
      } as any
    );

    const ship = put(Battleship, player, 15, 5);

    // Whichever way it goes.
    for (let y = 0; y < 20; y++) {
      put(Submarine, enemy, 17, y);
    }

    ship.action(
      ship.actions(at(19, 5)).find((action) => action instanceof GoTo)!
    );
    expect(ship.tile().x()).to.equal(16);
    expect(ship.moves().value()).to.be.greaterThan(1);
    expect([ship.busy(), ship.active()]).to.deep.equal([null, true]);
    expect(
      game.strategyNotes.filter((note) => note.value() instanceof Array).length
    ).to.equal(0);
  });

  it('should not turn an attack on a Privateer it is under into one that breaks a peace', async (): Promise<void> => {
    const { game, player, at, addCity, addPlayer } = await setUp(),
      stranger = addPlayer(),
      put = (Type: any, owner: any, x: number, y: number): Unit =>
        new Type(null, owner, at(x, y), game.rules, game.transports),
      ship = put(Battleship, player, 16, 9),
      orders = (): string[] =>
        ship.actions(at(17, 9)).map((action) => action.constructor.name);

    addCity(stranger, 3, 14);
    game.interactions.register(new Contact(player, stranger, game.rules));
    put(Privateer, stranger, 17, 9);

    const alone = orders();

    expect(alone).to.include('Attack');
    put(Submarine, stranger, 17, 9);
    expect(orders()).to.deep.equal(alone);
  });

  it('should be noted by who found it and where, all of which a save keeps', async (): Promise<void> => {
    const { game, player, enemy, at, addCity } = await setUp(),
      put = (Type: any, owner: any, x: number, y: number): Unit =>
        new Type(null, owner, at(x, y), game.rules, game.transports),
      submarine = put(Submarine, enemy, 17, 5),
      ship = put(Battleship, player, 16, 5);

    addCity(enemy, 3, 3);
    ship.action(
      ship.actions(at(17, 5)).find((action) => action instanceof Move)!
    );

    const [note] = game.strategyNotes.filter((one) =>
      one.key().includes('found')
    );

    expect(note.value().by).to.deep.equal([player]);
    expect(note.value().tile).to.equal(submarine.tile());
  });
});
