import { Barracks } from '../city-improvement/CityImprovements';
import { BronzeWorking, Feudalism, IronWorking } from '../science/Advances';
import { Elite, Veteran } from '../unit/UnitImprovements';
import {
  Legionary,
  MedievalInfantry,
  Settlers,
  Swordman,
  Warrior,
} from '../unit/Units';
import { Setting, setUp } from './lib/game';
import AfterTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/AfterTurn';
import City from '@civ-clone/core-city/City';
import { Iron } from '../world/TerrainFeatures';
import { LeonardosWorkshop } from '../wonder/Wonders';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
import UpgradeUnit from '@civ-clone/base-unit-action-upgrade/UpgradeUnit';
import UpgradeUnits from '@civ-clone/base-unit-action-upgrade/Strategies/UpgradeUnits';
import { expect } from 'chai';
import { goldOf } from '@civ-clone/base-unit-action-upgrade/lib/gold';
import { upgradeGold } from '../unit/Rules/Unit/upgrade';

describe('upgrades', function (): void {
  this.timeout(20000);

  const upgradeOf = (unit: Unit): UpgradeUnit | undefined =>
    unit
      .actions(unit.tile())
      .find((action) => action instanceof UpgradeUnit) as any;

  it('should cost three gold for each shield more, or half of it', (): void => {
    expect(upgradeGold(Warrior, Swordman)).to.equal(60);
    expect(upgradeGold(Swordman, MedievalInfantry)).to.equal(30);
    expect(upgradeGold(Swordman, MedievalInfantry, true)).to.equal(15);
    // Never gives gold back.
    expect(upgradeGold(Swordman, Warrior)).to.equal(0);
  });

  const armoury = async (): Promise<
    Setting & { city: City; warrior: Unit; gold: any }
  > => {
    const setting = await setUp(),
      { game, player, enemy, at, addCity } = setting,
      city = addCity(player, 5, 5),
      gold = goldOf(game.playerTreasuries, player)!;

    // The player is Rome, whose Legionaries stand in for Swordsmen. The Settlers keep the enemy from being beaten.
    new Settlers(null, enemy, at(1, 1), game.rules);
    game.terrainFeatures.register(new Iron(at(5, 5).terrain()));
    [BronzeWorking, IronWorking].forEach((advance) =>
      game.playerResearch.getByPlayer(player).addAdvance(advance)
    );
    game.cityImprovements.register(new Barracks(city, game.rules));
    gold.set(500);

    return {
      ...setting,
      city,
      gold,
      warrior: new Warrior(city, player, at(5, 5), game.rules),
    };
  };

  it('should need Barracks, a city of one’s own and what the new unit is made of', async (): Promise<void> => {
    const { game, player, at, city, warrior, addCity } = await armoury(),
      plain = addCity(player, 9, 9),
      there = new Warrior(plain, player, at(9, 9), game.rules),
      outside = new Warrior(city, player, at(6, 5), game.rules);

    expect(upgradeOf(warrior)?.target() === Legionary).to.equal(true);
    expect(upgradeOf(warrior)?.cost()).to.equal(60);
    expect(upgradeOf(there) === undefined).to.equal(true);
    expect(upgradeOf(outside) === undefined).to.equal(true);

    // The iron gone, there is nothing to make swords of from the next turn.
    game.turn.increment();
    game.terrainFeatures.unregister(
      ...game.terrainFeatures.getByTerrain(at(5, 5).terrain())
    );
    expect(upgradeOf(warrior) === undefined).to.equal(true);
  });

  it('should go as far along the line as the city could build', async (): Promise<void> => {
    const { game, player, warrior } = await armoury();

    game.playerResearch.getByPlayer(player).addAdvance(Feudalism);

    expect(upgradeOf(warrior)?.target() === MedievalInfantry).to.equal(true);
    expect(upgradeOf(warrior)?.cost()).to.equal(90);
  });

  it('should take the gold, end the turn and make an elite a veteran, however hurt', async (): Promise<void> => {
    const { game, warrior, gold } = await armoury();

    game.unitImprovements.register(new Elite(warrior));
    warrior.setDamage(4);
    warrior.action(upgradeOf(warrior) as any);

    expect(warrior instanceof Legionary).to.equal(true);
    expect(warrior.hitPoints()).to.deep.equal([1, 4]);
    expect(warrior.moves().value()).to.equal(0);
    expect(gold.value()).to.equal(440);
    expect(
      game.unitImprovements
        .getByUnit(warrior)
        .map((improvement) => improvement instanceof Veteran)
    ).to.deep.equal([true]);
  });

  it('should cost half with Leonardo’s Workshop', async (): Promise<void> => {
    const { game, city, warrior } = await armoury();

    game.cityImprovements.register(
      new LeonardosWorkshop(city, game.rules) as any
    );

    expect(upgradeOf(warrior)?.cost()).to.equal(30);
  });

  it('should be paid for by a computer player after all its cities need', async (): Promise<void> => {
    const { game, player } = await setUp();

    class Other extends Strategy {
      handles = (action: unknown): boolean => action instanceof AfterTurn;
    }

    // Registered after these rules, as the shared computer players' are.
    const other = new Other(game.rules),
      ordered =
        (game.strategies.register(other),
        game.strategies.ordered(new AfterTurn(player, player)));

    // All but sending agents, which that would leave nothing for.
    expect(ordered.indexOf(other)).to.equal(1);
    expect(ordered[ordered.length - 1] instanceof UpgradeUnits).to.equal(true);
  });
});
