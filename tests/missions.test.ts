import {
  ArmyUnit,
  Bomber,
  Explorer,
  F15,
  Fighter,
  Frigate,
  Privateer,
  Spearman,
  StealthBomber,
  Warrior,
} from '../unit/Units';
import { Attack, Move, Pillage, SneakAttack } from '../unit/Actions';
import { Barracks, Palace, Temple } from '../city-improvement/CityImprovements';
import { Mine, Road } from '../world/TileImprovements';
import { Contact } from '../diplomacy/Interactions';
import Patrolling from '../bombard/Patrolling';
import { Peace } from '../diplomacy/Declarations';
import Bombard from '../bombard/Bombard';
import PrecisionStrike from '../bombard/PrecisionStrike';
import Reconnaissance from '../bombard/Reconnaissance';
import { SmartWeapons } from '../science/Advances';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { armyMembers } from '../unit/ArmyMembers';
import { atWar } from '../diplomacy/lib/standing';
import { canSee } from '../bombard/lib/sight';
import { expect } from 'chai';
import { setUp } from './lib/game';

const order = (unit: Unit, to: Tile, Type: any): any =>
    unit.actions(to).find((action) => action.constructor === Type),
  offered = (unit: Unit, to: Tile, Type: any): boolean =>
    order(unit, to, Type) !== undefined;

describe('what aircraft do besides bombing', function (): void {
  this.timeout(20000);

  it('should show what lies about a tile in range, for the turn', async (): Promise<void> => {
    const { game, player, at, addCity } = await setUp(),
      city = addCity(player, 3, 5),
      bomber = new Bomber(null, player, city.tile(), game.rules),
      known = (): boolean =>
        game.playerWorlds.getByPlayer(player).includes(at(11, 5));

    expect(offered(bomber, city.tile(), Reconnaissance)).to.equal(false);
    expect([canSee(player, at(11, 5), game), known()]).to.eql([false, false]);

    bomber.action(order(bomber, at(9, 5), Reconnaissance));
    expect([canSee(player, at(11, 5), game), known()]).to.eql([true, true]);
    expect(bomber.tile() === city.tile()).to.equal(true);
    expect(bomber.moves().value()).to.equal(0);

    game.turn.increment();
    expect([canSee(player, at(11, 5), game), known()]).to.eql([false, true]);
  });

  it('should say what became of an aircraft that was met on its way to look', async (): Promise<void> => {
    const { game, player, enemy, at, addCity, rollEach } = await setUp(),
      home = addCity(player, 5, 5),
      told: [boolean, boolean][] = [],
      // Whether the fighter finds it, then each round of their fight: under half the time, the fighter's.
      fly = (...rolls: number[]): void => {
        const fighter = new Fighter(null, enemy, at(9, 5), game.rules),
          bomber = new Bomber(null, player, home.tile(), game.rules);

        fighter.setBusy(new Patrolling());
        rollEach(...rolls);
        bomber.action(order(bomber, at(9, 5), Reconnaissance));
        fighter.destroy(null);
      };

    game.engine.on(
      'unit:reconnoitred',
      (unit: Unit, _tile: Tile, looked: boolean) =>
        told.push([unit.destroyed(), looked])
    );

    fly(0, 0);
    fly(0, 0.99);
    fly(0.99, 0.99);

    // Shot down, turned back, and not found at all.
    expect(told).to.eql([
      [true, false],
      [false, false],
      [false, true],
    ]);
  });

  it('should strike a city’s buildings and spare its units, with Smart Weapons', async (): Promise<void> => {
    const { game, player, enemy, at, addCity, roll } = await setUp(),
      home = addCity(player, 5, 5),
      city = addCity(enemy, 8, 5, 3),
      guard = new Spearman(null, enemy, city.tile(), game.rules),
      stealth = new StealthBomber(null, player, home.tile(), game.rules),
      bomber = new Bomber(null, player, home.tile(), game.rules),
      size = (): number => game.cityGrowth.getByCity(city).size(),
      ready = (): void => {
        game.turn.increment();
        stealth.moves().set(1);
        stealth.action(order(stealth, city.tile(), PrecisionStrike));
      };

    new Explorer(null, player, at(8, 6), game.rules);
    game.cityImprovements.register(
      ...[Barracks, Temple].map((Type) => new Type(city, game.rules) as any)
    );
    roll(0);

    expect(offered(stealth, city.tile(), PrecisionStrike)).to.equal(false);
    game.playerResearch.getByPlayer(player).addAdvance(SmartWeapons);
    expect(offered(bomber, city.tile(), PrecisionStrike)).to.equal(false);
    expect(offered(stealth, guard.tile(), Bombard)).to.equal(true);

    // Never met, and never missing.
    roll(0.1);
    ready();
    expect(guard.damage()).to.equal(0);
    expect(
      game.cityImprovements
        .getByCity(city)
        .filter((building) => !(building instanceof Palace)).length
    ).to.equal(0);

    const before = size();

    expect(before).to.be.greaterThan(1);
    ready();
    expect(size()).to.be.lessThan(before);
    expect(guard.damage()).to.equal(0);
    expect(
      offered(
        new F15(null, player, home.tile(), game.rules),
        city.tile(),
        PrecisionStrike
      )
    ).to.equal(size() > 1);
  });
});

describe('units that hide whose they are', function (): void {
  this.timeout(20000);

  it('should attack, and be attacked, without a war', async (): Promise<void> => {
    const { game, player, at, addCity, addPlayer } = await setUp(),
      other = addPlayer(),
      raider = new Privateer(
        null,
        player,
        at(15, 5),
        game.rules,
        game.transports
      ),
      honest = new Frigate(
        null,
        player,
        at(15, 7),
        game.rules,
        game.transports
      ),
      victim = new Frigate(null, other, at(15, 6), game.rules, game.transports);

    game.interactions.register(
      new Contact(player, other, game.rules),
      new Peace(player, other, game.rules, game.turn)
    );

    expect([
      offered(raider, victim.tile(), Attack),
      offered(raider, victim.tile(), SneakAttack),
      offered(honest, victim.tile(), Attack),
      offered(honest, victim.tile(), SneakAttack),
      offered(victim, raider.tile(), Attack),
      offered(victim, honest.tile(), Attack),
    ]).to.eql([true, false, false, true, true, false]);

    raider.action(order(raider, victim.tile(), Attack));
    expect(raider.destroyed() || victim.destroyed()).to.equal(true);
    expect(
      atWar({ interactionRegistry: game.interactions } as any, player, other)
    ).to.equal(false);
  });
});

describe('an army', function (): void {
  this.timeout(20000);

  it('should pillage at once and go on', async (): Promise<void> => {
    const { game, player, at } = await setUp(),
      tile = at(5, 5),
      army = new ArmyUnit(null, player, tile, game.rules),
      warrior = new Warrior(null, player, tile, game.rules);

    void armyMembers;
    [new Mine(tile, game.rules), new Road(tile, game.rules)];

    const pillage = (unit: Unit): any =>
        unit.actions(tile).find((action) => action instanceof Pillage),
      moves = army.moves().value();

    army.action(pillage(army));
    expect(
      game.tileImprovements.getByTile(tile).map((i) => i.constructor.name)
    ).to.eql(['Road']);
    expect(army.moves().value()).to.equal(moves);
    expect(army.busy() === null || army.busy() === undefined).to.equal(true);

    warrior.action(pillage(warrior));
    expect(game.tileImprovements.getByTile(tile).length).to.equal(1);
    expect(warrior.moves().value()).to.equal(0);
  });
});
