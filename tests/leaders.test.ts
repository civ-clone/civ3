import {
  ArmyUnit,
  Artillery,
  Cavalry,
  Galley,
  Horseman,
  Marine,
  MilitaryLeader,
  ScientificLeader,
  Settlers,
  Spearman,
  Swordman,
  Warrior,
} from '../unit/Units';
import { Alphabet, BronzeWorking, Masonry } from '../science/Advances';
import { Attack, CaptureCity, GoTo } from '../unit/Actions';
import { Elite, Veteran, Victorious } from '../unit/UnitImprovements';
import {
  FinishBuild,
  FormArmy,
  JoinArmy,
  StartAgeOfScience,
} from '../leaders/Actions';
import { MilitaryAcademy, Pentagon } from '../wonder/SmallWonders';
import { AGE_OF_SCIENCE_TURNS, agesOfScience } from '../leaders/AgeOfScience';
import { BasePathFinder } from '@civ-clone/simple-world-path/BasePathFinder';
import { Barracks } from '../city-improvement/CityImprovements';
import { Production } from '../city/Yields';
import City from '@civ-clone/core-city/City';
import { Setting, setUp } from './lib/game';
import Leaders from '../computer-player/Strategies/Leaders';
import { ActiveUnit } from '@civ-clone/library-unit/PlayerActions';
import { Pyramids } from '../wonder/Wonders';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { armyMembers } from '../unit/ArmyMembers';
import { expect } from 'chai';
import hasAbility from '../unit/lib/abilities';
import { membersOf } from '../unit/lib/army';

const offered = (unit: Unit, to: Tile, Type: any): any =>
    unit.actions(to).find((action) => action instanceof Type),
  give = (unit: Unit, to: Tile, Type: any): void => {
    const action = offered(unit, to, Type);

    expect(action instanceof Type, `${Type.name} offered`).to.equal(true);
    unit.action(action);
  },
  of = (setting: Setting, Type: any): Unit[] =>
    setting.game.units
      .getByPlayer(setting.player)
      .filter((unit) => unit instanceof Type),
  rank = ({ game }: Setting, unit: Unit, Improvement: any): void =>
    game.unitImprovements.register(new Improvement(unit)),
  /** An army at 5, 5 of `kinds`, each a veteran. */
  armyOf = (setting: Setting, ...kinds: any[]): Unit => {
    const { game, player, at } = setting,
      army = new ArmyUnit(null, player, at(5, 5), game.rules);

    // So that a player without a city isn't beaten as their units join.
    new Settlers(null, player, at(1, 9), game.rules);

    kinds.forEach((Kind) => {
      const unit = new Kind(null, player, at(5, 5), game.rules);

      rank(setting, unit, Veteran);
      give(unit, unit.tile(), JoinArmy);
    });

    return army;
  };

describe('leaders and armies', function (): void {
  this.timeout(20000);

  it('should make a military leader of an elite win, once for each unit', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, enemy, at, roll } = setting,
      swords = new Swordman(null, player, at(5, 5), game.rules),
      attack = (): void => {
        const prey = new Warrior(null, enemy, at(6, 5), game.rules);

        swords.moves().set(1);
        game.turn.increment();
        roll(0);
        give(swords, prey.tile(), Attack);
        expect(prey.destroyed()).to.equal(true);
      };

    // So that the enemy isn't beaten for good.
    new Settlers(null, enemy, at(1, 1), game.rules);

    // Not elite until this win makes it so.
    rank(setting, swords, Veteran);
    attack();
    expect(of(setting, MilitaryLeader).length).to.equal(0);

    attack();
    expect(of(setting, MilitaryLeader).length).to.equal(1);
    expect(of(setting, MilitaryLeader)[0].tile() === swords.tile()).to.equal(
      true
    );

    of(setting, MilitaryLeader)[0].destroy();
    attack();
    expect(of(setting, MilitaryLeader).length).to.equal(0);
  });

  it('should make an army of a leader where there are the cities for one', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, at, addCity } = setting,
      leader = new MilitaryLeader(null, player, at(5, 5), game.rules);

    addCity(player, 5, 5);
    addCity(player, 9, 5);
    addCity(player, 5, 9);
    expect(offered(leader, leader.tile(), FormArmy)).to.equal(undefined);
    addCity(player, 9, 9);
    give(leader, leader.tile(), FormArmy);
    expect(leader.destroyed()).to.equal(true);
    expect(of(setting, ArmyUnit).length).to.equal(1);
    // It has nothing to fight with yet.
    expect(of(setting, ArmyUnit)[0].attack().value()).to.equal(0);
  });

  it('should make an army of its members', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, at } = setting,
      army = armyOf(setting, Cavalry, Cavalry, Cavalry);

    expect(of(setting, Cavalry).length).to.equal(0);
    expect(army.attack().value()).to.equal(9);
    expect(army.defence().value()).to.equal(4);
    expect(army.hitPoints()).to.eql([12, 12]);
    expect(army.movement().value()).to.equal(4);
    expect(army.visibility().value()).to.equal(2);

    // Full, until it can be larger.
    const more = new Swordman(null, player, at(5, 5), game.rules);

    expect(offered(more, more.tile(), JoinArmy)).to.equal(undefined);
  });

  it('should make larger armies that fight better together with the Wonders for them', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, at, addCity } = setting,
      city = addCity(player, 9, 9),
      army = armyOf(setting, Cavalry, Cavalry, Cavalry);

    game.cityImprovements.register(new MilitaryAcademy(city, game.rules));
    expect(army.attack().value()).to.equal(10);
    game.cityImprovements.register(new Pentagon(city, game.rules));

    const slow = new Swordman(null, player, at(5, 5), game.rules);

    slow.setDamage(1);
    give(slow, slow.tile(), JoinArmy);
    expect(membersOf(army, game).length).to.equal(4);
    expect(army.hitPoints()).to.eql([14, 15]);
    expect(army.movement().value()).to.equal(2);
  });

  it('should have the next member fight once the best is badly hurt', async (): Promise<void> => {
    const setting = await setUp(),
      army = armyOf(setting, Swordman, Spearman);

    // 3 + floor(4 / 6), and a Spearman's 2 + floor(4 / 6) to defend.
    expect(army.attack().value()).to.equal(3);
    army.setDamage(2);
    expect(army.attack().value()).to.equal(3);
    army.setDamage(3);
    expect(army.attack().value()).to.equal(1);
  });

  it('should only let fighting land units join, and one without any take no city', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, enemy, at, addCity } = setting,
      army = armyOf(setting),
      settlers = new Settlers(null, player, at(5, 5), game.rules),
      artillery = new Artillery(null, player, at(5, 5), game.rules);

    addCity(enemy, 6, 5);
    expect(offered(settlers, settlers.tile(), JoinArmy)).to.equal(undefined);
    expect(offered(artillery, artillery.tile(), JoinArmy)).to.equal(undefined);
    expect(offered(army, at(6, 5), CaptureCity)).to.equal(undefined);
    give(new Swordman(null, player, at(5, 5), game.rules), at(5, 5), JoinArmy);
    expect(offered(army, at(6, 5), CaptureCity) !== undefined).to.equal(true);
  });

  it('should be victorious after a win, make no leader and leave nothing behind', async (): Promise<void> => {
    const setting = await setUp(),
      { game, enemy, at, roll } = setting,
      army = armyOf(setting, Swordman),
      prey = new Warrior(null, enemy, at(6, 5), game.rules);

    new Settlers(null, enemy, at(1, 1), game.rules);
    roll(0);
    give(army, prey.tile(), Attack);
    expect(prey.destroyed()).to.equal(true);
    expect(
      game.unitImprovements
        .getByUnit(army)
        .map((improvement) => improvement.constructor.name)
    )
      .to.include(Victorious.name)
      .and.not.include(Elite.name);
    expect(of(setting, MilitaryLeader).length).to.equal(0);
    // It may attack again, as armies do.
    expect(hasAbility(army, 'blitz', game)).to.equal(true);
    expect(hasAbility(army, 'amphibious', game)).to.equal(false);

    army.destroy();
    expect(game.extension(armyMembers).length).to.equal(0);
  });

  it('should have a scientific leader for the first in the world to learn an advance', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, enemy, addCity, roll } = setting;

    addCity(player, 5, 5);
    addCity(enemy, 9, 9);
    roll(0.99);
    game.playerResearch.getByPlayer(enemy).addAdvance(Alphabet);
    roll(0);
    game.playerResearch.getByPlayer(player).addAdvance(Alphabet);
    expect(of(setting, ScientificLeader).length).to.equal(0);
    game.playerResearch.getByPlayer(player).addAdvance(BronzeWorking);
    expect(of(setting, ScientificLeader).length).to.equal(1);
  });

  it('should finish what a city builds, a Great Wonder only by a scientific leader', async (): Promise<void> => {
    const { game, player, at, addCity } = await setUp(),
      city: City = addCity(player, 5, 5),
      cityBuild = game.cityBuilds.getByCity(city),
      military = new MilitaryLeader(null, player, at(5, 5), game.rules),
      scientific = new ScientificLeader(null, player, at(5, 5), game.rules);

    game.playerResearch.getByPlayer(player).addAdvance(Masonry);
    cityBuild.build(Warrior as any);
    expect(
      offered(military, military.tile(), FinishBuild) !== undefined
    ).to.equal(true);
    cityBuild.build(Pyramids as any);
    expect(offered(military, military.tile(), FinishBuild)).to.equal(undefined);
    give(scientific, scientific.tile(), FinishBuild);
    expect(cityBuild.remaining()).to.equal(0);
    expect(scientific.destroyed()).to.equal(true);
  });

  it('should add to research for the turns an age of science lasts', async (): Promise<void> => {
    const { game, player, at, addCity } = await setUp();

    addCity(player, 5, 5);

    const leader = new ScientificLeader(null, player, at(5, 5), game.rules),
      later = new ScientificLeader(null, player, at(5, 5), game.rules);

    give(leader, leader.tile(), StartAgeOfScience);
    expect(offered(later, later.tile(), StartAgeOfScience)).to.equal(undefined);

    for (let turn = 0; turn < AGE_OF_SCIENCE_TURNS; turn++) {
      expect(
        game.extension(agesOfScience).getByPlayer(player) !== null
      ).to.equal(true);
      game.rules.process(TurnStart, player);
    }

    expect(game.extension(agesOfScience).getByPlayer(player)).to.equal(null);
  });

  it('should have a computer player bring a leader home, form an army and fill it', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, at, addCity } = setting,
      strategy = new Leaders(game),
      act = (unit: Unit): boolean =>
        strategy.attempt(new ActiveUnit(player, unit)),
      leader = new MilitaryLeader(null, player, at(7, 5), game.rules);

    game.pathFinders.register(BasePathFinder);
    addCity(player, 5, 5);
    addCity(player, 9, 9);
    addCity(player, 5, 9);
    addCity(player, 1, 5);

    expect(act(leader)).to.equal(true);
    leader.moves().set(3);

    while (leader.tile() !== at(5, 5)) {
      give(leader, at(5, 5), GoTo);
    }

    expect(act(leader)).to.equal(true);

    const [army] = of(setting, ArmyUnit);

    new Spearman(null, player, at(5, 5), game.rules);

    const horse = new Horseman(null, player, at(5, 5), game.rules);

    expect(act(army)).to.equal(true);
    expect(act(horse)).to.equal(true);
    expect(membersOf(army, game).length).to.equal(1);
  });

  it('should have a leader won from a ship come forward in the nearest city', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, enemy, at, addCity, roll } = setting,
      ship = new Galley(null, player, at(14, 5), game.rules),
      marine = new Marine(null, player, at(14, 5), game.rules),
      prey = new Warrior(null, enemy, at(13, 5), game.rules);

    addCity(player, 2, 2);
    addCity(player, 9, 5);
    new Settlers(null, enemy, at(1, 15), game.rules);
    (ship as any).stow(marine);
    rank(setting, marine, Elite);
    marine.moves().set(1);
    game.turn.increment();
    roll(0);
    give(marine, prey.tile(), Attack);

    expect(prey.destroyed()).to.equal(true);
    expect(
      of(setting, MilitaryLeader).map((leader) => leader.tile() === at(9, 5))
    ).to.deep.equal([true]);
  });

  it('should have the last of an army fight on once all are down to a hit point', async (): Promise<void> => {
    const setting = await setUp(),
      army = armyOf(setting, Cavalry, Warrior, Warrior),
      attackAt = (damage: number): number => {
        army.setDamage(damage);

        return army.attack().value();
      },
      fresh = attackAt(0),
      last = army.hitPoints()[1] - 1;

    expect(attackAt(last)).to.be.lessThan(fresh);
    expect(attackAt(last)).to.equal(attackAt(5));
  });

  it('should not let what a military leader gave go to a Great Wonder', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, at, addCity } = setting,
      city = addCity(player, 5, 5),
      cityBuild = game.cityBuilds.getByCity(city),
      research = game.playerResearch.getByPlayer(player),
      leader = new MilitaryLeader(null, player, at(5, 5), game.rules);

    [BronzeWorking, Masonry].forEach((advance) => research.addAdvance(advance));
    cityBuild.build(Barracks as any);
    cityBuild.add(new Production(7));
    give(leader, at(5, 5), FinishBuild);

    expect(cityBuild.remaining()).to.equal(0);
    cityBuild.build(Pyramids as any);
    expect(cityBuild.progress().value()).to.equal(7);
    cityBuild.build(Barracks as any);
    expect(cityBuild.remaining()).to.equal(0);

    // However long it waits first, and no more than once.
    game.turn.increment();
    cityBuild.add(new Production(2));
    cityBuild.build(Pyramids as any);
    expect(cityBuild.progress().value()).to.equal(9);
    game.rules.process(TurnStart, player);
    cityBuild.add(new Production(20));

    const own = cityBuild.progress().value();

    cityBuild.build(Barracks as any);
    cityBuild.add(new Production(1));
    cityBuild.build(Pyramids as any);
    expect(cityBuild.progress().value()).to.equal(own + 1);
  });

  it('should have a computer player bring in one from the next tile, and never repeat what does nothing', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, at, addCity } = setting,
      strategy = new Leaders(game),
      attempt = (unit: Unit): boolean =>
        strategy.attempt(new ActiveUnit(player, unit) as any);

    addCity(player, 5, 5);
    addCity(player, 12, 12);

    const leader = new MilitaryLeader(null, player, at(6, 5), game.rules);

    expect(attempt(leader)).to.equal(true);
    expect(leader.tile() === at(5, 5)).to.equal(true);

    // At sea, from where no step leads to land.
    const lost = new MilitaryLeader(null, player, at(14, 5), game.rules);

    expect(attempt(lost)).to.equal(false);
  });
});
