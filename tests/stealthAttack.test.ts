import {
  Battleship,
  Bomber,
  Destroyer,
  Infantry,
  Paratrooper,
  Spearman,
  StealthBomber,
  Submarine,
  Transport,
} from '../unit/Units';
import { Attack } from '../unit/Actions';
import Bombard from '../bombard/Bombard';
import { Contact } from '../diplomacy/Interactions';
import StealthAttack from '../bombard/StealthAttack';
import StealthBombard from '../bombard/StealthBombard';
import Unit from '@civ-clone/core-unit/Unit';
import { expect } from 'chai';
import { stealthTargets } from '../bombard/lib/stealth';
import { targetsOn } from '../bombard/lib/targets';
import { setUp } from './lib/game';

describe('stealth attacks', function (): void {
  this.timeout(20000);

  const world = async () => {
    const context = await setUp(),
      { addCity, enemy, game, at } = context;

    // Somebody with no city and no Settlers is out of the game with their first loss.
    addCity(enemy, 3, 15);

    return {
      ...context,
      put: (Type: any, owner: any, x: number, y: number): Unit =>
        new Type(null, owner, at(x, y), game.rules, game.transports),
      order: (unit: Unit, x: number, y: number, Type: any): any =>
        unit.actions(at(x, y)).find((action) => action.constructor === Type),
    };
  };

  const names = (units: Unit[]): string[] =>
    units.map((unit) => unit.sourceClass().name).sort();

  it('should have a submarine sink the ship that is picked, past a stronger one', async (): Promise<void> => {
    const { player, enemy, put, order, roll } = await world(),
      submarine = put(Submarine, player, 16, 5),
      battleship = put(Battleship, enemy, 17, 5);

    // Nothing to pick from, with one ship alone.
    expect(order(submarine, 17, 5, StealthAttack)).to.equal(undefined);
    expect(order(submarine, 17, 5, Attack)).to.not.equal(undefined);

    const transport = put(Transport, enemy, 17, 5),
      attack = order(submarine, 17, 5, StealthAttack);

    expect(names(attack.targets())).to.eql(['Battleship', 'Transport']);

    roll(0);
    attack.perform('Transport');

    expect([transport, battleship].map((ship) => ship.destroyed())).to.eql([
      true,
      false,
    ]);
    expect(battleship.damage()).to.equal(0);
  });

  it('should aim at the most battered of a type, and leave an ordinary attack to the best defender', async (): Promise<void> => {
    const { player, enemy, put, order, roll } = await world(),
      submarines = [0, 1].map(() => put(Submarine, player, 16, 5)),
      fresh = put(Destroyer, enemy, 17, 5),
      hurt = put(Destroyer, enemy, 17, 5),
      battleship = put(Battleship, enemy, 17, 5);

    hurt.setDamage(1);
    roll(0);
    order(submarines[0], 17, 5, StealthAttack).perform('Destroyer');
    expect([fresh, hurt].map((ship) => ship.destroyed())).to.eql([false, true]);
    expect(battleship.damage()).to.equal(0);

    order(submarines[1], 17, 5, Attack).perform();
    expect(battleship.destroyed()).to.equal(true);
    expect(fresh.destroyed()).to.equal(false);
  });

  it('should be for submarines and stealth aircraft alone, against enemies', async (): Promise<void> => {
    const { game, player, enemy, addPlayer, put, order } = await world(),
      stranger = addPlayer(),
      [submarine, destroyer] = [Submarine, Destroyer].map((Type) =>
        put(Type, player, 16, 5)
      );

    game.interactions.register(new Contact(player, stranger, game.rules));
    put(Transport, stranger, 17, 6);
    put(Transport, stranger, 17, 6);
    [1, 2].forEach(() => put(Transport, enemy, 17, 5));

    expect(order(destroyer, 17, 5, StealthAttack)).to.equal(undefined);
    expect(order(submarine, 17, 5, StealthAttack)).to.not.equal(undefined);
    expect(order(submarine, 17, 6, StealthAttack)).to.equal(undefined);
  });

  it('should have a stealth bomber hit only the one picked, of those it may', async (): Promise<void> => {
    const { player, enemy, at, addCity, put, order, roll } = await world(),
      home = addCity(player, 5, 5),
      [x, y] = [home.tile().x(), home.tile().y()],
      stealth = put(StealthBomber, player, x, y),
      bomber = put(Bomber, player, x, y),
      guard = put(Infantry, enemy, 9, 5),
      soldier = put(Paratrooper, enemy, 9, 5),
      weakest = put(Spearman, enemy, 9, 5);

    put(Spearman, player, 8, 5);
    expect(order(bomber, 9, 5, StealthBombard)).to.equal(undefined);
    expect(order(bomber, 9, 5, Bombard)).to.not.equal(undefined);

    const attack = order(stealth, 9, 5, StealthBombard);

    expect(names(attack.targets())).to.eql(['Paratrooper', 'Spearman']);

    roll(0);
    attack.perform('Paratrooper');

    // Three shots, each of them on one unit.
    expect(soldier.destroyed() || soldier.damage() === 3).to.equal(true);
    expect([guard, weakest].map((unit) => unit.damage())).to.eql([0, 0]);
    expect(at(9, 5)).to.equal(guard.tile());
    expect(order(stealth, 9, 5, StealthBombard)).to.equal(undefined);
  });

  it('should not pick out those aboard a ship, nor count them', async (): Promise<void> => {
    const { at, player, enemy, game, put, order } = await world(),
      submarine = put(Submarine, player, 16, 5),
      transport = put(Transport, enemy, 17, 5) as any,
      soldier = put(Paratrooper, enemy, 17, 5);

    transport.stow(soldier, at(17, 5));
    expect(order(submarine, 17, 5, StealthAttack)).to.equal(undefined);

    put(Battleship, enemy, 17, 5);
    expect(
      names(stealthTargets(put(StealthBomber, player, 14, 5), at(17, 5), game))
    ).to.eql(['Battleship', 'Transport']);
    transport.setDamage(1);
    expect(
      targetsOn(put(Bomber, player, 14, 5), at(17, 5), game)
        .flat()
        .some((target) => target.kind === 'unit' && target.unit === soldier)
    ).to.equal(false);
  });

  it('should attack nobody if the one picked has gone', async (): Promise<void> => {
    const { player, enemy, put, order, roll } = await world(),
      submarine = put(Submarine, player, 16, 5),
      [battleship, transport] = [Battleship, Transport].map((Type) =>
        put(Type, enemy, 17, 5)
      ),
      moves = submarine.moves().value(),
      attack = order(submarine, 17, 5, StealthAttack);

    roll(0);
    transport.destroy(null);
    attack.perform('Transport');
    expect(battleship.destroyed()).to.equal(false);
    expect(submarine.moves().value()).to.equal(moves);
  });
});
