import { Attack, Defence } from '@civ-clone/core-unit/Yields';
import { battleOdds } from '@civ-clone/base-strategy-ai/Rules/BattleOdds';
import {
  Battleship,
  Bomber,
  Cannon,
  Catapult,
  Curragh,
  Fighter,
  Galleon,
  Privateer,
  Spearman,
  Warrior,
} from '../unit/Units';
import { ActiveUnit } from '@civ-clone/library-unit/PlayerActions';
import ArmySize from '@civ-clone/base-leader-personality/Rules/Player/ArmySize';
import Effect from '@civ-clone/core-rule/Effect';
import BasePathFinder from '@civ-clone/simple-world-path/BasePathFinder';
import Guns from '../computer-player/Strategies/Guns';
import { NavalSuperiorityRole } from '@civ-clone/base-unit-role/Roles';
import Unit from '@civ-clone/core-unit/Unit';
import { dependenciesOf } from '../diplomacy/registerRules';
import { expect } from 'chai';
import { makePeace } from '@civ-clone/base-diplomacy/lib/declareWar';
import registerGoTo from '@civ-clone/base-unit-action-goto/registerRules';
import { roleOf } from '@civ-clone/base-unit-role/roleOf';
import { setUp } from './lib/game';
import { unitTable } from '../unit/unitTable';
import { unitsWanted } from '@civ-clone/base-strategy-ai/Rules/UnitsWanted';

describe('what computer players at war build and do with it', function (): void {
  this.timeout(20000);

  /** Two cities near the enemy's only one, and one far from it. */
  const atWar = async () => {
    const setting = await setUp(),
      { game, player, enemy, addCity } = setting,
      front = addCity(player, 9, 2, 3),
      second = addCity(player, 9, 6, 3),
      rear = addCity(player, 1, 13, 3),
      strategy = new Guns(game);

    addCity(enemy, 12, 3, 3);
    registerGoTo(game);
    game.pathFinders.register(BasePathFinder);

    return {
      ...setting,
      front,
      rear,
      second,
      act: (unit: Unit): boolean => {
        const action = new ActiveUnit(player, unit);

        return strategy.handles(action) && strategy.attempt(action);
      },
      unitIn: (Type: any, city: any): Unit =>
        new Type(null, player, city.tile(), game.rules),
      wanted: (turns: number, ...types: any[]) =>
        unitsWanted(
          game.rules,
          rear,
          types.map((unit) => ({ unit, cost: 50, turns }))
        ).map(({ unit, have, wanted }) => [unit.name, have, wanted]),
    };
  };

  it('should be guns for the cities near the enemy’s, bombers and fighters, the best of each', async (): Promise<void> => {
    const { wanted, unitIn, rear } = await atWar();

    expect(wanted(5, Warrior, Catapult, Cannon, Bomber, Fighter)).to.eql([
      ['Cannon', 0, 4],
      ['Bomber', 0, 1],
      ['Fighter', 0, 1],
    ]);

    unitIn(Catapult, rear);
    unitIn(Bomber, rear);
    expect(wanted(5, Cannon, Bomber, Fighter)).to.eql([
      ['Cannon', 1, 4],
      ['Fighter', 0, 1],
    ]);
    // An aircraft is worth more of a city's time than a gun, but not any amount.
    expect(wanted(15, Cannon, Fighter)).to.eql([['Fighter', 0, 1]]);
    expect(wanted(25, Cannon, Fighter)).to.eql([]);
  });

  it('should count what their cities are building', async (): Promise<void> => {
    const { game, front, wanted } = await atWar(),
      build = game.cityBuilds.getByCity(front);

    (build as any).building = () => ({ item: () => Cannon });
    expect(wanted(5, Cannon)).to.eql([['Cannon', 1, 4]]);
  });

  it('should be more of them for a leader who keeps a large army', async (): Promise<void> => {
    const { game, wanted } = await atWar();

    game.rules.register(new ArmySize(new Effect((): number => 1.5)));
    expect(wanted(5, Cannon, Bomber)).to.eql([
      ['Cannon', 0, 6],
      ['Bomber', 0, 2],
    ]);
  });

  it('should be none of them at peace', async (): Promise<void> => {
    const { game, player, enemy, wanted } = await atWar();

    makePeace(dependenciesOf(game), player, enemy);
    expect(wanted(5, Cannon, Bomber, Fighter)).to.eql([]);
  });

  it('should be ships that fight, which nothing else is for', async (): Promise<void> => {
    const { game } = await setUp();

    expect(
      [Battleship, Curragh, Galleon, Privateer, Warrior, Bomber].map(
        (Type) => roleOf(Type, game.rules) === NavalSuperiorityRole
      )
    ).to.eql([true, false, false, false, false, false]);
    // No two rules give a unit different roles.
    unitTable.forEach(({ unit }) => roleOf(unit, game.rules));
  });

  it('should take guns to the guarded cities near the enemy’s, two to each, and keep them there', async (): Promise<void> => {
    const { act, front, second, rear, unitIn } = await atWar();

    // With nobody to guard them anywhere else, they stay where they are.
    const waiting = unitIn(Cannon, rear);

    expect(act(waiting)).to.equal(true);
    expect(waiting.tile() === rear.tile()).to.equal(true);
    expect(waiting.moves().value()).to.equal(0);

    [front, second, rear].forEach((city) => unitIn(Spearman, city));

    const going = unitIn(Cannon, rear);

    expect(act(going)).to.equal(true);
    expect(going.tile() === rear.tile()).to.equal(false);

    // One that is there stays, until there are enough without it.
    const [first, another, spare] = [front, front, front].map((city) =>
      unitIn(Cannon, city)
    );

    expect(act(spare)).to.equal(true);
    expect(spare.tile() === front.tile()).to.equal(false);
    expect(act(first)).to.equal(true);
    expect(first.tile() === front.tile()).to.equal(true);
    expect(act(another)).to.equal(true);
    expect(another.tile() === front.tile()).to.equal(true);
  });

  it('should take a gun out of a city near the enemy’s that has nobody left to guard it', async (): Promise<void> => {
    const { act, front, second, unitIn } = await atWar(),
      gun = unitIn(Cannon, front);

    unitIn(Spearman, second);
    expect(act(gun)).to.equal(true);
    expect(gun.tile() === front.tile()).to.equal(false);
  });

  it('should have a gun stand ready each turn, not dig in for good', async (): Promise<void> => {
    const { act, front, unitIn } = await atWar();

    unitIn(Spearman, front);

    const gun = unitIn(Cannon, front);

    expect(act(gun)).to.equal(true);
    expect(gun.busy() === null).to.equal(true);
  });

  it('should keep a gun in while an enemy that attacks is about', async (): Promise<void> => {
    const { act, at, enemy, front, game, rear, unitIn } = await atWar();

    unitIn(Spearman, front);

    const gun = unitIn(Cannon, rear),
      raider = new Warrior(null, enemy, at(4, 10), game.rules);

    expect(act(gun)).to.equal(true);
    expect(gun.tile() === rear.tile()).to.equal(true);
    raider.destroy();

    const other = unitIn(Cannon, rear);

    expect(act(other)).to.equal(true);
    expect(other.tile() === rear.tile()).to.equal(false);
  });

  it('should count guns only where they can get to', async (): Promise<void> => {
    const { game, player, addCity, at, wanted } = await atWar();

    // Everything but the far south is one land, and that another.
    const land = (tile: any): number => (tile.y() >= 16 ? 1 : 0);

    (game.landMasses as any).getByTile = (tile: any) => ({
      hasTile: (other: any) => land(other) === land(tile),
    });
    addCity(player, 2, 17, 3);
    new Cannon(null, player, at(2, 17), game.rules);
    expect(wanted(5, Cannon)).to.eql([['Cannon', 0, 4]]);
  });

  it('should be none of them while there are more units than can be paid for', async (): Promise<void> => {
    const { rear, unitIn, wanted } = await atWar();

    for (let made = 0; made < 60; made++) {
      unitIn(Warrior, rear);
    }

    expect(wanted(5, Cannon, Bomber, Fighter)).to.eql([]);
  });

  it('should see a battle as this game fights it, whatever moves are left', async (): Promise<void> => {
    const { game, player, enemy, at } = await setUp(),
      battleship = new Battleship(null, player, at(16, 5), game.rules),
      galleon = new Galleon(null, enemy, at(17, 5), game.rules),
      privateer = new Privateer(null, player, at(16, 7), game.rules),
      odds = (attacker: Unit, strength: number, against: number) =>
        battleOdds(
          game.rules,
          attacker,
          galleon,
          new Attack(strength),
          new Defence(against)
        )!;

    expect(odds(battleship, 3, 3)).to.be.closeTo(0.5, 0.001);

    const fresh = odds(battleship, 4, 3);

    expect(fresh).to.be.greaterThan(0.5);
    battleship.moves().set(1 / 3);
    expect(odds(battleship, 4, 3)).to.equal(fresh);

    // A Privateer may attack anybody, but is only sent after those its player is at war with.
    expect(odds(privateer, 4, 3)).to.be.greaterThan(0.5);
    makePeace(dependenciesOf(game), player, enemy);
    expect(odds(privateer, 4, 3)).to.equal(0);
  });

  it('should leave everybody else to do what they do', async (): Promise<void> => {
    const { act, rear, unitIn } = await atWar();

    expect(act(unitIn(Spearman, rear))).to.equal(false);
    expect(act(unitIn(Bomber, rear))).to.equal(false);
  });
});
