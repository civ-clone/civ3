import {
  Artillery,
  Battleship,
  Bomber,
  Carrier,
  Catapult,
  CruiseMissile,
  Destroyer,
  Explorer,
  Fighter,
  Flak,
  NuclearSubmarine,
  Pikeman,
  Spearman,
  TacticalNuclear,
  Transport,
} from '../unit/Units';
import AirSuperiority from '../bombard/AirSuperiority';
import { Attack, Move } from '../unit/Actions';
import Bombard from '../bombard/Bombard';
import Rebase from '../bombard/Rebase';
import Temple from '@civ-clone/base-city-improvement-temple/Temple';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { CityWalls } from '../city-improvement/CityImprovements';
import {
  bombardTargets,
  defenceAgainst,
  hitChance,
} from '../bombard/lib/targets';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { expect } from 'chai';
import freeShot from '../bombard/lib/freeShots';
import { setUp } from './lib/game';

const order = (unit: Unit, to: Tile, Type: any): any =>
    unit.actions(to).find((action) => action instanceof Type),
  give = (unit: Unit, to: Tile, Type: any): void => {
    const action = order(unit, to, Type);

    expect(action instanceof Type, `${Type.name} offered`).to.equal(true);
    unit.action(action);
  };

describe('bombardment', function (): void {
  this.timeout(20000);

  it('should hit by the known example, 47% on dug-in Infantry and 43% on a building', (): void => {
    expect(hitChance(12, 13.5)).to.be.closeTo(0.47, 0.001);
    expect(hitChance(12, 16)).to.be.closeTo(0.43, 0.002);
    expect(hitChance(0, 0)).to.equal(0);
  });

  it('should take hit points, but never the last, from as far as the range', async (): Promise<void> => {
    const { game, player, enemy, at } = await setUp(),
      gun = new Artillery(null, player, at(5, 5), game.rules),
      near = new Spearman(null, enemy, at(7, 5), game.rules),
      far = new Spearman(null, enemy, at(8, 5), game.rules);

    new Explorer(null, player, at(7, 6), game.rules);

    expect(order(gun, far.tile(), Bombard) === undefined).to.equal(true);
    expect(
      bombardTargets(gun, game).map((tile) => [tile.x(), tile.y()])
    ).to.eql([[7, 5]]);

    const [whole] = near.hitPoints();

    give(gun, near.tile(), Bombard);
    expect(near.hitPoints()[0]).to.equal(whole - 2);
    expect(
      order(gun, near.tile(), Bombard) === undefined,
      'twice a turn'
    ).to.equal(true);

    gun.moves().set(1);
    game.turn.increment();
    near.setDamage(whole - 1);
    expect(
      order(gun, near.tile(), Bombard) === undefined,
      'at a hit point'
    ).to.equal(true);
    expect(near.destroyed()).to.equal(false);
  });

  it('should count a diagonal step as one, on every side', async (): Promise<void> => {
    const { game, player, enemy, at } = await setUp(),
      ring = (steps: number): [number, number][] =>
        [-steps, 0, steps].flatMap((x) =>
          [-steps, 0, steps]
            .filter((y) => x !== 0 || y !== 0)
            .map((y): [number, number] => [5 + x, 5 + y])
        ),
      hits = (Gun: any): number => {
        const gun = new Gun(null, player, at(5, 5), game.rules),
          reached = bombardTargets(gun, game).length;

        gun.destroy();

        return reached;
      };

    // Sees two tiles about it.
    new Explorer(null, player, at(5, 4), game.rules);
    ring(1).forEach(
      ([x, y]) => new Spearman(null, enemy, at(x, y), game.rules)
    );
    expect(hits(Catapult)).to.equal(8);
    [4, 5, 6].forEach((y) => new Explorer(null, player, at(4, y), game.rules));
    new Spearman(null, enemy, at(3, 3), game.rules);
    expect(hits(Catapult)).to.equal(8);
    expect(hits(Artillery)).to.equal(9);
  });

  it("should not be offered on what its player can't see", async (): Promise<void> => {
    const { game, player, enemy, at } = await setUp(),
      gun = new Artillery(null, player, at(5, 5), game.rules),
      target = new Spearman(null, enemy, at(7, 5), game.rules);

    expect(order(gun, target.tile(), Bombard) === undefined).to.equal(true);
    expect(bombardTargets(gun, game).length).to.equal(0);
    new Explorer(null, player, at(7, 6), game.rules);
    expect(order(gun, target.tile(), Bombard) === undefined).to.equal(false);
  });

  it('should not be fired in defence by guns that are cargo', async (): Promise<void> => {
    const { game, player, enemy, at } = await setUp(),
      ship = new Transport(null, enemy, at(16, 5), game.rules, game.transports),
      gun = new Artillery(null, enemy, ship.tile(), game.rules),
      attacker = new Destroyer(null, player, at(15, 5), game.rules);

    expect(freeShot(attacker, ship, game)).to.equal(0);
    gun.destroy();

    const ashore = new Artillery(null, enemy, at(5, 5), game.rules),
      guarded = new Spearman(null, enemy, at(5, 5), game.rules);

    expect(
      freeShot(new Spearman(null, player, at(6, 5), game.rules), guarded, game)
    ).to.equal(1);
    // Nothing is left of it in a save once it is gone.
    ashore.destroy();
    expect(
      game.strategyNotes.filter((note) => note.key().includes('free-shots'))
        .length
    ).to.equal(0);
  });

  it('should miss when the roll says so', async (): Promise<void> => {
    const { game, player, enemy, at, roll } = await setUp(),
      gun = new Catapult(null, player, at(5, 5), game.rules),
      target = new Pikeman(null, enemy, at(6, 5), game.rules);

    roll(0.99);
    give(gun, target.tile(), Bombard);
    expect(target.damage()).to.equal(0);
  });

  it('should leave those at peace alone', async (): Promise<void> => {
    const { game, player, enemy, at } = await setUp(),
      gun = new Catapult(null, player, at(5, 5), game.rules),
      target = new Pikeman(null, enemy, at(6, 5), game.rules),
      { Peace } = require('../diplomacy/Declarations');

    game.interactions.register(new Peace(player, enemy, game.rules));
    expect(order(gun, target.tile(), Bombard) === undefined).to.equal(true);
  });

  it("should hit a city's units first, then its buildings and people, but never the last of them", async (): Promise<void> => {
    const { game, player, enemy, at, addCity, roll } = await setUp(),
      city = addCity(enemy, 6, 5, 3),
      growth = game.cityGrowth.getByCity(city),
      temple = new Temple(city, game.rules);

    if (!game.cityImprovements.getByCity(city).includes(temple)) {
      game.cityImprovements.register(temple);
    }

    const shoot = (): void => {
      const gun = new Catapult(null, player, at(5, 5), game.rules);

      give(gun, city.tile(), Bombard);
    };

    roll(0);
    shoot();
    expect(temple.destroyed()).to.equal(true);
    expect(game.cityImprovements.getByCity(city).includes(temple)).to.equal(
      false
    );

    shoot();
    shoot();
    expect(growth.size()).to.equal(1);
    expect(
      order(
        new Catapult(null, player, at(5, 5), game.rules),
        city.tile(),
        Bombard
      ) === undefined
    ).to.equal(true);
  });

  it('should count Walls as 8 and not as a percentage', async (): Promise<void> => {
    const { game, player, enemy, at, addCity } = await setUp(),
      city = addCity(enemy, 6, 5),
      gun = new Catapult(null, player, at(5, 5), game.rules),
      ship = new Battleship(null, player, at(14, 5), game.rules),
      target = new Spearman(null, enemy, city.tile(), game.rules),
      before = defenceAgainst(gun, target, game);

    const walls = new CityWalls(city, game.rules);

    if (!game.cityImprovements.getByCity(city).includes(walls)) {
      game.cityImprovements.register(walls);
    }

    expect(defenceAgainst(gun, target, game)).to.equal(before + 8);
    expect(defenceAgainst(ship, target, game)).to.equal(before);
  });

  it('should use a missile up', async (): Promise<void> => {
    const { game, player, enemy, at } = await setUp(),
      missile = new CruiseMissile(null, player, at(5, 5), game.rules),
      target = new Spearman(null, enemy, at(8, 5), game.rules);

    new Explorer(null, player, at(8, 6), game.rules);
    expect(order(missile, at(5, 6), Move) instanceof Move).to.equal(true);
    give(missile, target.tile(), Bombard);
    expect(missile.destroyed()).to.equal(true);
    expect(target.destroyed()).to.equal(true);
  });
});

describe('aircraft', function (): void {
  this.timeout(20000);

  it('should fly missions and rebase, and never move or attack', async (): Promise<void> => {
    const { game, player, enemy, at, addCity } = await setUp();

    addCity(player, 5, 5);

    const other = addCity(player, 5, 15),
      bomber = new Bomber(null, player, at(5, 5), game.rules),
      fighter = new Fighter(null, player, at(5, 5), game.rules),
      target = new Spearman(null, enemy, at(6, 5), game.rules);

    expect(order(bomber, at(5, 6), Move) === undefined).to.equal(true);
    expect(order(fighter, target.tile(), Attack) === undefined).to.equal(true);
    expect(order(bomber, at(5, 5), AirSuperiority) === undefined).to.equal(
      true
    );

    give(bomber, target.tile(), Bombard);
    expect(target.destroyed()).to.equal(true);
    expect(bomber.tile() === at(5, 5)).to.equal(true);

    give(fighter, other.tile(), Rebase);
    expect(fighter.tile() === other.tile()).to.equal(true);
    expect(fighter.moves().value()).to.equal(0);
  });

  it('should land on a carrier, sail with it and leave it', async (): Promise<void> => {
    const { game, player, at, addCity } = await setUp(),
      city = addCity(player, 13, 5),
      carrier = new Carrier(
        null,
        player,
        at(14, 5),
        game.rules,
        game.transports
      ),
      bomber = new Bomber(null, player, city.tile(), game.rules);

    give(bomber, carrier.tile(), Rebase);
    expect(bomber.tile() === at(14, 5)).to.equal(true);
    expect(carrier.cargo().includes(bomber)).to.equal(true);

    give(carrier, at(15, 5), Move);
    expect(bomber.tile() === at(15, 5)).to.equal(true);

    bomber.moves().set(bomber.movement().value());
    give(bomber, city.tile(), Rebase);
    expect(carrier.cargo().length).to.equal(0);
    expect(bomber.tile() === city.tile()).to.equal(true);
  });

  it('should be met by a fighter on air superiority, once a turn', async (): Promise<void> => {
    const { game, player, enemy, at, addCity } = await setUp();

    addCity(player, 5, 5);

    const city = addCity(enemy, 9, 5),
      fighter = new Fighter(null, enemy, city.tile(), game.rules),
      target = new Spearman(null, enemy, at(8, 5), game.rules),
      first = new Bomber(null, player, at(5, 5), game.rules),
      second = new Bomber(null, player, at(5, 5), game.rules);

    new Explorer(null, player, at(8, 6), game.rules);
    give(fighter, fighter.tile(), AirSuperiority);
    give(first, target.tile(), Bombard);
    expect(first.destroyed()).to.equal(true);
    expect(target.damage()).to.equal(0);

    give(second, target.tile(), Bombard);
    expect(second.destroyed()).to.equal(false);
    expect(target.destroyed()).to.equal(true);
  });

  it('should be given orders again each turn by a computer player, and leave patrol to bomb', async (): Promise<void> => {
    const { game, player, enemy, at, addCity } = await setUp();

    addCity(player, 5, 5);

    const fighter = new Fighter(null, player, at(5, 5), game.rules),
      target = new Spearman(null, enemy, at(6, 5), game.rules);

    give(fighter, fighter.tile(), AirSuperiority);
    expect(fighter.active()).to.equal(false);
    game.rules.process(TurnStart, player);
    expect(fighter.active()).to.equal(true);
    expect(fighter.busy()).to.equal(null);

    give(fighter, fighter.tile(), AirSuperiority);
    fighter.moves().set(1);
    give(fighter, target.tile(), Bombard);
    expect(fighter.busy()).to.equal(null);
  });

  it('should be given orders again each turn aboard a carrier, by a computer player', async (): Promise<void> => {
    const { game, player, at, addCity } = await setUp(),
      city = addCity(player, 13, 5),
      carrier = new Carrier(
        null,
        player,
        at(14, 5),
        game.rules,
        game.transports
      ),
      bomber = new Bomber(null, player, city.tile(), game.rules);

    give(bomber, carrier.tile(), Rebase);
    expect(bomber.active()).to.equal(false);
    game.rules.process(TurnStart, player);
    expect(bomber.active()).to.equal(true);
    expect(carrier.hasCargo()).to.equal(true);
  });

  it('should not land on a submarine, which is for missiles', async (): Promise<void> => {
    const { game, player, at, addCity } = await setUp(),
      city = addCity(player, 13, 5),
      submarine = new NuclearSubmarine(
        null,
        player,
        at(14, 5),
        game.rules,
        game.transports
      );

    expect(
      submarine.canStow(new Bomber(null, player, city.tile(), game.rules))
    ).to.equal(false);
    expect(
      submarine.canStow(
        new TacticalNuclear(null, player, city.tile(), game.rules)
      )
    ).to.equal(true);
  });

  it('should be shot at by the guns there', async (): Promise<void> => {
    const { game, player, enemy, at, addCity } = await setUp();

    addCity(player, 5, 5);

    const gun = new Flak(null, enemy, at(8, 5), game.rules),
      bomber = new Bomber(null, player, at(5, 5), game.rules);

    new Explorer(null, player, at(8, 6), game.rules);
    give(bomber, gun.tile(), Bombard);
    expect(bomber.destroyed()).to.equal(true);
    expect(gun.damage()).to.equal(0);
  });
});
