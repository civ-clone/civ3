import {
  Archer,
  Horseman,
  JavelinThrower,
  ModernArmor,
  Settlers,
  Spearman,
  Warrior,
  Workers,
} from '../unit/Units';
import { Attack, Move } from '../unit/Actions';
import { Fortress } from '../world/TileImprovements';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { expect } from 'chai';
import { fight } from '../unit/lib/rounds';
import { setUp } from './lib/game';

const give = (unit: Unit, to: Tile, Type: any): void => {
    const action = unit.actions(to).find((action) => action instanceof Type);

    expect(action instanceof Type, `${Type.name} offered`).to.equal(true);
    unit.action(action!);
  },
  rolls = (...values: number[]): (() => number) => {
    let next = 0;

    return () => values[next++];
  };

describe('battles', function (): void {
  this.timeout(20000);

  it('should say that a lost round costs one hit point, for whoever weighs an attack', async (): Promise<void> => {
    const { game, player, at } = await setUp();

    expect(
      [Horseman, ModernArmor, Workers].map((UnitType) =>
        new UnitType(null, player, at(5, 5), game.rules).firepower().value()
      )
    ).to.eql([1, 1, 1]);
  });

  it('should let one down to its last hit point get away, on its one chance', (): void => {
    const side = { strength: 1, hitPoints: 3 };

    expect(
      fight(side, side, rolls(0.9, 0.9, 0.4), { attacker: 0.5, defender: 0 })
    ).to.eql({
      attackerWon: false,
      attackerDamage: 2,
      defenderDamage: 0,
      gotAway: true,
    });
    // It fails, and fights on, with no second chance.
    expect(
      fight(side, side, rolls(0.9, 0.9, 0.6, 0.1, 0.9), {
        attacker: 0.5,
        defender: 0,
      })
    ).to.eql({ attackerWon: false, attackerDamage: 3, defenderDamage: 1 });
    // Not once the other is as badly off.
    expect(
      fight(side, side, rolls(0.1, 0.1, 0.9, 0.9, 0.9), {
        attacker: 1,
        defender: 0,
      }).gotAway
    ).to.equal(undefined);
  });

  it('should send a fast attacker home from a slow defender', async (): Promise<void> => {
    const { game, player, enemy, at, rollEach } = await setUp(),
      horse = new Horseman(null, player, at(5, 5), game.rules),
      spears = new Spearman(null, enemy, at(6, 5), game.rules);

    rollEach(0.99, 0.99, 0);
    give(horse, spears.tile(), Attack);
    expect(horse.destroyed()).to.equal(false);
    expect(horse.tile() === at(5, 5)).to.equal(true);
    expect(horse.hitPoints()[0]).to.equal(1);
    expect(spears.destroyed()).to.equal(false);
  });

  it('should send a fast defender off, but never out of a city', async (): Promise<void> => {
    const { game, player, enemy, at, addCity, rollEach } = await setUp(),
      archer = new Archer(null, player, at(5, 5), game.rules),
      horse = new Horseman(null, enemy, at(6, 5), game.rules);

    rollEach(0, 0, 0);
    give(archer, horse.tile(), Attack);
    expect(horse.destroyed()).to.equal(false);
    expect(horse.tile().distanceFrom(at(5, 5))).to.be.greaterThan(1);
    expect(game.units.getByTile(at(6, 5)).length).to.equal(0);

    addCity(enemy, 6, 10);

    const held = new Horseman(null, enemy, at(6, 10), game.rules),
      other = new Archer(null, player, at(5, 10), game.rules);

    rollEach(0);
    give(other, held.tile(), Attack);
    expect(held.destroyed()).to.equal(true);
  });

  it('should have one archer in a stack fire before the fight, once a turn', async (): Promise<void> => {
    const { game, player, enemy, at, rollEach } = await setUp(),
      spears = new Spearman(null, enemy, at(6, 5), game.rules),
      first = new Warrior(null, player, at(5, 5), game.rules),
      second = new Warrior(null, player, at(5, 5), game.rules);

    new Archer(null, enemy, spears.tile(), game.rules);
    // Its civilization is not beaten with it.
    new Settlers(null, enemy, at(9, 9), game.rules);

    // The shot hits, then the attacker wins every round, but for the first.
    rollEach(0, 0.99, 0);
    give(first, spears.tile(), Attack);
    expect(first.damage()).to.equal(2);

    // Only the first of the two a turn is fired on.
    const left = game.units.getByTile(at(6, 5));

    expect(left.length).to.equal(1);
    rollEach(0.99, 0);

    const [archer] = left;

    give(second, archer.tile(), Attack);
    expect(second.damage()).to.equal(1);
  });

  it('should have one in a Fortress fire on who passes', async (): Promise<void> => {
    const { game, player, enemy, at, rollEach } = await setUp(),
      tile = at(6, 5);

    game.tileImprovements.register(new Fortress(tile, game.rules));
    new Archer(null, enemy, tile, game.rules);

    const passer = new Horseman(null, player, at(5, 4), game.rules);

    rollEach(0);
    give(passer, at(5, 5), Move);
    expect(passer.damage()).to.equal(1);
    give(passer, at(5, 6), Move);
    expect(passer.damage()).to.equal(1);
  });

  it("should have nobody in a ship's hold fire, or be fired on, as it passes", async (): Promise<void> => {
    const { game, player, enemy, at, rollEach } = await setUp(),
      passes = (unit: Unit, from: Tile): void =>
        game.rules.process(
          Moved,
          unit,
          new Move(from, unit.tile(), unit, game.rules)
        ) as unknown as void;

    // Ashore, and at sea just off it.
    new ModernArmor(null, enemy, at(13, 5), game.rules);
    rollEach(0);

    const cargo = new Warrior(null, player, at(14, 6), game.rules);

    passes(cargo, at(14, 5));
    expect(cargo.damage()).to.equal(0);

    new ModernArmor(null, enemy, at(14, 12), game.rules);

    const walker = new Horseman(null, player, at(13, 12), game.rules);

    passes(walker, at(13, 11));
    expect(walker.damage()).to.equal(0);
    // As it would be from ashore.
    new ModernArmor(null, enemy, at(12, 12), game.rules);
    passes(walker, at(13, 11));
    expect(walker.damage()).to.equal(1);
  });

  it('should make Workers of some of those that it beats', async (): Promise<void> => {
    const { game, player, enemy, at, rollEach } = await setUp(),
      thrower = new JavelinThrower(null, player, at(5, 5), game.rules),
      warrior = new Warrior(null, enemy, at(6, 5), game.rules);

    new Settlers(null, enemy, at(9, 9), game.rules);
    rollEach(0);
    give(thrower, warrior.tile(), Attack);
    expect(warrior.destroyed()).to.equal(true);
    expect(
      game.units.getByPlayer(player).filter((unit) => unit instanceof Workers)
        .length
    ).to.equal(1);
  });
});
