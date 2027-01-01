import {
  ArmyUnit,
  Catapult,
  Galley,
  Settlers,
  Transport,
  Warrior,
  Workers,
} from '../unit/Units';
import declareWar, { makePeace } from '../diplomacy/lib/declareWar';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import Agreement from '@civ-clone/core-agreement/Agreement';
import Client from '@civ-clone/core-client/Client';
import CanBeWorked from '@civ-clone/core-city/Rules/CanBeWorked';
import Player from '@civ-clone/core-player/Player';
import RightOfPassageTerm from '@civ-clone/base-deal-term-right-of-passage/RightOfPassageTerm';
import { SneakMove } from '../unit/Actions';
import { TellToLeave } from '../trespass/PlayerActions';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { Embark, Move } from '../unit/Actions';
import { Fortified } from '../unit/UnitImprovements';
import { Coast, Sea } from '../world/Terrains';
import { ArmyMembers, armyMembers } from '../unit/ArmyMembers';
import { mightSink } from '../unit/Rules/Player/turnEnd';
import { unitEntry } from '../unit/unitTable';
import { wayOut, withdraw } from '../trespass/lib/withdraw';
import { agreements } from '@civ-clone/core-agreement/Agreement';
import { atWar } from '../diplomacy/lib/standing';
import { attitudeReasons } from '../diplomacy/lib/attitude';
import { cultureStores } from '@civ-clone/base-yield-culture/CultureStore';
import { drawBorders } from '../culture/lib/borders';
import { canSee } from '../bombard/lib/sight';
import Tile from '@civ-clone/core-world/Tile';
import { answerOrders, canTell, tellToLeave } from '../trespass/lib/telling';
import { dependenciesOf } from '../diplomacy/registerRules';
import { expect } from 'chai';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { setUp } from './lib/game';
import { toldToLeave } from '../trespass/lib/trespassers';

/** A person, who says `answer` to whatever they are asked. */
class Person extends Client {
  asked: string[] = [];
  answer: unknown = false;

  chooseFromList = async (meta: any): Promise<any> => {
    this.asked.push(meta.key());

    return this.answer;
  };
}

describe('trespass', function (): void {
  this.timeout(20000);

  const start = async () => {
    const setting = await setUp(),
      { addCity, at, enemy, game, player } = setting,
      dependencies = dependenciesOf(game),
      told: [Player, Player, boolean][] = [],
      left: Unit[] = [];

    addCity(player, 2, 2, 1, true);
    addCity(enemy, 8, 8, 1, true);
    makePeace(dependencies, player, enemy);
    game.engine.on(
      'player:told-to-leave',
      (who: Player, by: Player, isOrder: boolean) =>
        told.push([who, by, isOrder])
    );
    game.engine.on(
      'units:withdrawn',
      (who: Player, from: Player, units: Unit[]) => left.push(...units)
    );

    return {
      ...setting,
      dependencies,
      told,
      left,
      person: (who: Player): Person => {
        const client = new Person(who);

        game.clients
          .getBy('player', who)
          .forEach((client) => game.clients.unregister(client));
        game.clients.register(client);

        return client;
      },
      unit: (Type: any, who: Player, x: number, y: number): Unit => {
        const made = new Type(null, who, at(x, y), game.rules, game.transports);

        if (!game.units.includes(made)) {
          game.units.register(made);
        }

        return made;
      },
      turnOf: async (who: Player): Promise<void> => {
        game.rules.process(TurnStart, who);
        await new Promise((resolve) => setTimeout(resolve, 0));
      },
    };
  };

  it('should let anybody over a border without breaking the peace', async (): Promise<void> => {
    const { at, dependencies, enemy, person, player, unit } = await start(),
      warrior = unit(Warrior, player, 6, 8),
      to = [at(7, 7), at(7, 8), at(7, 9)].find(
        (tile) => holderOf(tile) === enemy
      )!;

    expect(holderOf(at(6, 8))).to.equal(null);

    const moves = (who: Unit): boolean =>
      who.actions(to).some((action) => action instanceof Move);

    // A computer player's army keeps off, and its Workers don't.
    expect(moves(warrior)).to.equal(false);
    expect(moves(unit(Workers, player, 6, 8))).to.equal(true);

    person(player);

    const actions = warrior.actions(to);

    expect(actions.some((action) => action instanceof Move)).to.equal(true);
    expect(actions.some((action) => action instanceof SneakMove)).to.equal(
      false
    );
    warrior.action(actions.find((action) => action instanceof Move)!);
    expect(warrior.tile()).to.equal(to);
    expect(atWar(dependencies, player, enemy)).to.equal(false);
  });

  it('should only stop a tile being worked at war', async (): Promise<void> => {
    const { at, dependencies, enemy, game, player, unit } = await start(),
      [city] = game.cities.getByPlayer(enemy),
      works = (tile: Tile): boolean =>
        game.rules.process(CanBeWorked, tile, city).every((may) => may),
      free = city
        .tiles()
        .entries()
        .find(
          (tile) => works(tile) && game.units.getByTile(tile).length === 0
        )!;

    unit(Warrior, player, free.x(), free.y());
    expect(works(free)).to.equal(true);
    declareWar(dependencies, player, enemy);
    expect(works(free)).to.equal(false);
  });

  it('should ask first, and order the next turn, if they could fight', async (): Promise<void> => {
    const { enemy, game, person, player, told, unit } = await start(),
      offered = (): boolean =>
        player
          .actions()
          .some(
            (action) =>
              action instanceof TellToLeave && action.value() === enemy
          );

    person(player);
    expect(offered()).to.equal(false);
    expect(tellToLeave(player, enemy, game)).to.equal(false);

    const workers = unit(Workers, enemy, 2, 3);

    expect(holderOf(workers.tile())).to.equal(player);
    expect(offered()).to.equal(true);
    expect(tellToLeave(player, enemy, game)).to.equal(true);
    expect(offered()).to.equal(false);

    game.turn.increment();
    // Workers are never ordered.
    expect(canTell(player, enemy, game)).to.equal(null);

    const warrior = unit(Warrior, enemy, 3, 2);

    expect(canTell(player, enemy, game)).to.equal('order');
    expect(
      attitudeReasons(game, enemy, player).find(
        ({ cause }) => cause === 'told-to-leave'
      )?.value
    ).to.equal(1);
    game.clients.register(new (class extends AIClient {})(enemy));
    tellToLeave(player, enemy, game);
    await Promise.resolve();
    expect(told.map(([, , isOrder]) => isOrder)).to.eql([false, true]);
    // It's no stronger than we are, so it goes, and its Workers too.
    expect(holderOf(warrior.tile())).not.to.equal(player);
    expect(holderOf(workers.tile())).not.to.equal(player);
    expect(toldToLeave(player, enemy, game)).to.equal(null);
    expect(
      attitudeReasons(game, enemy, player).find(
        ({ cause }) => cause === 'told-to-leave'
      )?.value
    ).to.equal(5);
  });

  const ordered = async (answer: unknown) => {
    const setting = await start(),
      { enemy, game, person, player, turnOf, unit } = setting,
      client = person(player),
      warrior = unit(Warrior, player, 8, 9);

    client.answer = answer;
    game.clients.register(new (class extends AIClient {})(enemy));
    await turnOf(enemy);
    expect(setting.told).to.eql([[player, enemy, false]]);
    await turnOf(player);
    expect(client.asked).to.eql([]);

    game.turn.increment();
    await turnOf(enemy);
    expect(setting.told[1]).to.eql([player, enemy, true]);
    expect(client.asked).to.eql([]);
    await turnOf(player);
    expect(client.asked).to.eql(['trespass.leave-or-fight']);

    return { ...setting, warrior };
  };

  it('should put a person who leaves off the land, nearby', async (): Promise<void> => {
    const { at, dependencies, enemy, left, player, warrior } = await ordered(
      null
    );

    expect(left).to.eql([warrior]);
    expect(holderOf(warrior.tile())).to.equal(null);
    expect(warrior.tile().isLand()).to.equal(true);
    expect(warrior.tile().distanceFrom(at(8, 9))).to.be.lessThan(4);
    expect(warrior.moves().value()).to.equal(0);
    expect(atWar(dependencies, player, enemy)).to.equal(false);
  });

  it('should be war if they would sooner fight', async (): Promise<void> => {
    const { at, dependencies, enemy, left, player, warrior } = await ordered(
      true
    );

    expect(left).to.eql([]);
    expect(warrior.tile()).to.equal(at(8, 9));
    expect(atWar(dependencies, player, enemy)).to.equal(true);
  });

  it('should have nothing to say of those let through, at war, or gone', async (): Promise<void> => {
    const { at, dependencies, enemy, game, player, turnOf, unit } =
        await start(),
      warrior = unit(Warrior, enemy, 2, 3);

    expect(canTell(player, enemy, game)).to.equal('ask');
    tellToLeave(player, enemy, game);
    warrior.setTile(at(11, 11));
    await turnOf(player);
    expect(toldToLeave(player, enemy, game)).to.equal(null);

    warrior.setTile(at(2, 3));
    expect(canTell(player, enemy, game)).to.equal('ask');

    const agreement = new Agreement(
      player,
      enemy,
      [new RightOfPassageTerm(player, enemy)],
      20,
      1
    );

    game.extension(agreements).register(agreement);
    expect(canTell(player, enemy, game)).to.equal(null);
    game.extension(agreements).unregister(agreement);
    expect(canTell(player, enemy, game)).to.equal('ask');

    declareWar(dependencies, player, enemy);
    expect(canTell(player, enemy, game)).to.equal(null);
  });

  it('should put a ship to sea with all aboard', async (): Promise<void> => {
    const { addCity, at, enemy, game, left, player, unit } = await start();

    addCity(player, 13, 5, 1, true);

    const held = [at(14, 4), at(14, 5), at(14, 6)].find(
        (tile) => holderOf(tile) === player
      )!,
      galley = unit(Transport, enemy, held.x(), held.y()) as any,
      settlers = unit(Settlers, enemy, held.x(), held.y());

    galley.stow(settlers, held);
    tellToLeave(player, enemy, game);
    game.turn.increment();
    unit(Warrior, enemy, 2, 3);
    game.clients.register(new (class extends AIClient {})(enemy));
    tellToLeave(player, enemy, game);
    await Promise.resolve();
    expect(left).to.include(galley).and.not.to.include(settlers);
    expect(galley.tile().isWater()).to.equal(true);
    expect(holderOf(galley.tile())).to.equal(null);
    expect(settlers.tile()).to.equal(galley.tile());
  });

  const canOrder = async (
    make: (setting: any, put: (Type: any) => Unit) => void
  ): Promise<unknown> => {
    const setting = await start(),
      { enemy, game, player, unit } = setting;

    make(setting, (Type) => unit(Type, enemy, 2, 3));
    tellToLeave(player, enemy, game);
    game.turn.increment();

    return canTell(player, enemy, game);
  };

  it('should order off an army by who is in it, and a ship by who is aboard', async (): Promise<void> => {
    expect(await canOrder((_, put) => put(Workers))).to.equal(null);
    expect(await canOrder((_, put) => put(ArmyUnit))).to.equal(null);
    expect(
      await canOrder(({ game }, put) => {
        const members = new ArmyMembers(put(ArmyUnit));

        members.add({ entry: unitEntry(Warrior)!, rank: 0 as any });
        game.extension(armyMembers).register(members);
      })
    ).to.equal('order');

    const ship =
      (Aboard: any) =>
      ({ addCity, at, enemy, player, unit }: any): void => {
        addCity(player, 13, 5, 1, true);

        const made = unit(Transport, enemy, 14, 5);

        expect(holderOf(at(14, 5))).to.equal(player);
        made.stow(unit(Aboard, enemy, 14, 5), at(14, 5));
      };

    expect(await canOrder(ship(Settlers))).to.equal(null);
    expect(await canOrder(ship(Warrior))).to.equal('order');
  });

  it('should put nobody where they would sink, or cannot sail to', async (): Promise<void> => {
    const { addCity, at, enemy, game, player, unit } = await start();

    addCity(player, 13, 5, 1, true);

    const galley = unit(Galley, enemy, 14, 5),
      out = (): Tile | null => wayOut(galley, game);

    const first = out();

    expect(first === null || !mightSink(galley, false, first)).to.equal(true);

    // All that is free is deep.
    for (let y = 0; y < 20; y++) {
      for (let x = 14; x < 20; x++) {
        if (holderOf(at(x, y)) === null) {
          at(x, y).setTerrain(new Sea(game.rules));
        }
      }
    }

    expect(out() === null).to.equal(true);

    const port = addCity(enemy, 13, 15, 1, true);

    expect(out() === port.tile()).to.equal(true);
  });

  it('should leave nobody dug in where they go, and hold it against them only so far', async (): Promise<void> => {
    const { enemy, game, player, unit } = await start(),
      warrior = unit(Warrior, enemy, 2, 3),
      blame = (): number | undefined =>
        attitudeReasons(game, enemy, player).find(
          ({ cause }) => cause === 'told-to-leave'
        )?.value;

    game.unitImprovements.register(new Fortified(warrior, game.rules));
    withdraw([warrior], game);
    expect(holderOf(warrior.tile())).to.equal(null);
    expect(
      game.unitImprovements
        .getByUnit(warrior)
        .some((improvement) => improvement instanceof Fortified)
    ).to.equal(false);

    for (let times = 0; times < 5; times++) {
      warrior.setTile(unit(Workers, player, 2, 3).tile());
      tellToLeave(player, enemy, game);
      game.turn.increment();
      tellToLeave(player, enemy, game);
      game.interactions.unregister(toldToLeave(player, enemy, game)!);
    }

    expect(blame()).to.equal(5);
  });

  it('should not send anybody into a gap between borders, nor a ship to a lake', async (): Promise<void> => {
    const { addCity, at, enemy, game, player, unit } = await start();

    [
      [5, 5],
      [8, 4],
      [11, 5],
      [12, 8],
      [11, 11],
      [5, 11],
      [4, 8],
    ].forEach(([x, y]) => addCity(enemy, x, y, 1, true));

    const gaps = new Set(
      at(8, 8)
        .getSurroundingArea(3)
        .entries()
        .filter((tile) => holderOf(tile) === null)
    );

    // There are some: the nearest free tiles to where it stands.
    expect(gaps.size).to.be.greaterThan(0);

    const warrior = unit(Warrior, player, 8, 6),
      out = wayOut(warrior, game)!;

    expect(holderOf(warrior.tile()) === enemy).to.equal(true);
    expect(gaps.has(out)).to.equal(false);
    expect(holderOf(out) !== enemy).to.equal(true);

    // All the free water is deep, and the one town on the water is on a lake.
    addCity(enemy, 13, 15, 1, true);
    at(1, 3).setTerrain(new Coast(game.rules));

    const galley = unit(Galley, player, 14, 15);

    expect(holderOf(galley.tile()) === enemy).to.equal(true);
    expect(wayOut(galley, game) === null).to.equal(true);
  });

  it('should have no computer player’s army follow its Workers in, or board a ship waiting there', async (): Promise<void> => {
    const { addCity, at, enemy, player, unit } = await start(),
      to = [at(7, 7), at(7, 8), at(7, 9)].find(
        (tile) => holderOf(tile) === enemy
      )!,
      warrior = unit(Warrior, player, 6, 8),
      can = (who: Unit, tile: Tile, Type: any): boolean =>
        who.actions(tile).some((action) => action.constructor === Type);

    unit(Workers, player, to.x(), to.y());
    expect(can(warrior, to, Move)).to.equal(false);
    // Nor its guns, which have no attack.
    expect(can(unit(Catapult, player, 6, 8), to, Move)).to.equal(false);

    addCity(enemy, 13, 15, 1, true);

    const shore = at(13, 17),
      waters = [at(14, 16), at(14, 17), at(14, 18)];

    unit(Transport, player, 14, 16);

    const soldier = unit(Warrior, player, shore.x(), shore.y());

    expect(holderOf(shore)).to.equal(null);
    expect(holderOf(waters[0]) === enemy).to.equal(true);
    expect(can(soldier, waters[0], Embark)).to.equal(false);
    unit(Transport, player, 14, 18);
    expect(holderOf(waters[2])).to.equal(null);
    expect(can(soldier, waters[2], Embark)).to.equal(true);
  });

  it('should be done with an order that was answered with war', async (): Promise<void> => {
    const { enemy, game, player } = await ordered(true);

    expect(toldToLeave(enemy, player, game)).to.equal(null);
  });

  it('should have nothing to say of those it does not see', async (): Promise<void> => {
    const { at, enemy, game, player, told, turnOf, unit } = await start(),
      [home] = game.cities.getByPlayer(player);

    // Borders past what the city sees.
    game.extension(cultureStores).forCity(home).add(100);
    drawBorders(game);

    const far = at(0, 0)
      .map()
      .entries()
      .find(
        (tile: Tile) =>
          holderOf(tile) === player &&
          tile.isLand() &&
          !canSee(player, tile, game)
      )!;

    expect(far).to.not.equal(undefined);

    const warrior = unit(Warrior, enemy, far.x(), far.y());

    expect(canTell(player, enemy, game)).to.equal(null);
    expect(tellToLeave(player, enemy, game)).to.equal(false);

    const watcher = unit(Warrior, player, far.x(), far.y());

    expect(canTell(player, enemy, game)).to.equal('ask');
    tellToLeave(player, enemy, game);
    watcher.destroy();

    // Out of sight isn't gone: what was asked still stands.
    await turnOf(player);
    expect(toldToLeave(player, enemy, game)).to.not.equal(null);
    expect(canTell(player, enemy, game)).to.equal(null);
    expect(told.length).to.equal(1);
    expect(at(far.x(), far.y())).to.equal(warrior.tile());
  });

  it('should ask a person once about each order, and again after a load', async (): Promise<void> => {
    const { enemy, game, person, player, turnOf, unit } = await start(),
      answers: ((fights: unknown) => void)[] = [],
      client = person(player);

    client.chooseFromList = (meta: any): Promise<any> => {
      client.asked.push(meta.key());

      return new Promise((resolve) => answers.push(resolve));
    };
    game.clients.register(new (class extends AIClient {})(enemy));
    unit(Warrior, player, 8, 9);
    await turnOf(enemy);
    game.turn.increment();
    await turnOf(enemy);
    await turnOf(player);
    expect(client.asked.length).to.equal(1);

    // The turn starts again, and whoever holds its end waits.
    await turnOf(player);

    let settled = false;

    const waiting = answerOrders(player, game).then(() => (settled = true));

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect([client.asked.length, settled]).to.eql([1, false]);

    answers[0](false);
    await waiting;
    expect(toldToLeave(enemy, player, game)).to.equal(null);
    await answerOrders(player, game);
    expect(client.asked.length).to.equal(1);
  });
});
