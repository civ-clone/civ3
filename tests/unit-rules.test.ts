import Colony from '../colonies/Colony';
import {
  MissileCruiser,
  Archer,
  ArmyUnit,
  Catapult,
  ChasquiScout,
  Conquistador,
  Crusader,
  Explorer,
  Flak,
  Galley,
  Keshik,
  RadarArtillery,
  Scout,
  Settlers,
  Spearman,
  Submarine,
  Tank,
  Warrior,
  Workers,
} from '../unit/Units';
import { Barricade, Fortress, Road } from '../world/TileImprovements';
import { Coast, Grassland, Hills, Mountains, Sea } from '../world/Terrains';
import { Construction, Engineering } from '../science/Advances';
import Agreement, { agreements } from '@civ-clone/core-agreement/Agreement';
import { Airport, CoastalFortress } from '../city-improvement/CityImprovements';
import { Move } from '../unit/Actions';
import MovementCost from '@civ-clone/core-unit/Rules/MovementCost';
import Player from '@civ-clone/core-player/Player';
import RightOfPassageTerm from '@civ-clone/base-deal-term-right-of-passage/RightOfPassageTerm';
import { River } from '../world/TerrainFeatures';
import { Setting, setUp } from './lib/game';
import Tile from '@civ-clone/core-world/Tile';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { dependenciesOf } from '../diplomacy/registerRules';
import drawBorders from '../culture/lib/borders';
import { expect } from 'chai';
import { makePeace } from '../diplomacy/lib/declareWar';

type UnitType = new (...args: any[]) => Unit;

describe('what units do on the land', function (): void {
  this.timeout(20000);

  const unitsIn = ({ game }: Setting) => ({
      make: (Type: UnitType, player: Player, tile: Tile): Unit =>
        new Type(null, player, tile, game.rules),
      cost: (unit: Unit, to: Tile): number =>
        Math.min(
          ...game.rules.process(
            MovementCost,
            unit,
            new Move(unit.tile(), to, unit, game.rules)
          )
        ),
      go: (unit: Unit, to: Tile): void =>
        unit.action(new Move(unit.tile(), to, unit, game.rules)),
      offers: (unit: Unit, name: string): boolean =>
        unit
          .actions(unit.tile())
          .some((action) => action.sourceClass().name === name),
      next: (player: Player): void => {
        game.turn.increment();
        game.rules.process(TurnStart, player);
      },
    }),
    hilly = (x: number, y: number) =>
      x >= 14 ? Sea : x === 6 ? Mountains : x === 7 ? Hills : Grassland;

  it('should take Explorers and Conquistadors everywhere as if by road', async (): Promise<void> => {
    const setting = await setUp(hilly),
      { player, at } = setting,
      { cost, make } = unitsIn(setting);

    [Explorer, Conquistador].forEach((Type) =>
      expect(cost(make(Type, player, at(5, 5)), at(6, 5))).to.equal(1 / 3)
    );
    expect(cost(make(Warrior, player, at(5, 5)), at(6, 5))).to.equal(3);
  });

  it('should have hills and mountains no harder for Keshiks and Chasqui Scouts', async (): Promise<void> => {
    const setting = await setUp(hilly),
      { player, at } = setting,
      { cost, make } = unitsIn(setting);

    // Some mountains are made volcanoes, which are as hard for them as for anybody.
    at(6, 5).setTerrain(new Mountains());
    [Keshik, ChasquiScout].forEach((Type) => {
      expect(cost(make(Type, player, at(5, 5)), at(6, 5))).to.equal(1);
      expect(cost(make(Type, player, at(6, 5)), at(7, 5))).to.equal(1);
    });
  });

  it('should have a land unit see further from higher ground', async (): Promise<void> => {
    const setting = await setUp(hilly),
      { player, at } = setting,
      { make } = unitsIn(setting),
      sight = (Type: UnitType, x: number): number =>
        make(Type, player, at(x, 5)).visibility().value();

    expect([5, 6, 7].map((x) => sight(Warrior, x))).to.eql([1, 2, 2]);
    // One that sees as far already sees no further.
    expect([5, 6].map((x) => sight(ArmyUnit, x))).to.eql([2, 2]);
  });

  it('should have a road no help over a river without Engineering', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, at } = setting,
      { cost, make } = unitsIn(setting);

    [4, 5, 6].forEach((x) =>
      game.tileImprovements.register(new Road(at(x, 5), game.rules))
    );
    [5, 6].forEach((x) =>
      game.terrainFeatures.register(new River(at(x, 5).terrain()))
    );

    const unit = make(Warrior, player, at(4, 5)),
      along = make(Warrior, player, at(5, 5));

    expect(cost(unit, at(5, 5))).to.equal(1);
    // Along it, and off it again.
    expect(cost(along, at(6, 5))).to.equal(1 / 3);
    expect(cost(along, at(4, 5))).to.equal(1 / 3);

    game.playerResearch.getByPlayer(player).addAdvance(Engineering);
    expect(cost(unit, at(5, 5))).to.equal(1 / 3);
  });

  it('should have Workers plant forests only with Engineering', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, at } = setting,
      { make, offers } = unitsIn(setting),
      workers = make(Workers, player, at(4, 5));

    expect(offers(workers, 'PlantForest')).to.equal(false);
    game.playerResearch.getByPlayer(player).addAdvance(Engineering);
    expect(offers(workers, 'PlantForest')).to.equal(true);
  });

  it('should have Crusaders build Fortresses, and nothing else', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, at } = setting,
      { make, next, offers } = unitsIn(setting),
      crusader = make(Crusader, player, at(4, 5));

    expect(offers(crusader, 'BuildFortress')).to.equal(false);
    game.playerResearch.getByPlayer(player).addAdvance(Construction);
    expect(offers(crusader, 'BuildFortress')).to.equal(true);
    expect(offers(crusader, 'BuildRoad')).to.equal(false);
    expect(offers(make(Archer, player, at(4, 5)), 'BuildFortress')).to.equal(
      false
    );

    crusader.action(
      crusader
        .actions(crusader.tile())
        .find((action) => action.sourceClass().name === 'BuildFortress')!
    );

    const built = (): boolean =>
      game.tileImprovements
        .getByTile(at(4, 5))
        .some((improvement) => improvement instanceof Fortress);

    // Sixteen turns of work, two a turn.
    Array.from({ length: 7 }).forEach(() => next(player));
    expect(built()).to.equal(false);
    next(player);
    expect(built()).to.equal(true);
  });

  describe('Barricades', (): void => {
    const barred = async () => {
      const setting = await setUp(),
        { game, enemy, at, addCity } = setting;

      addCity(enemy, 6, 5);
      drawBorders(game);
      game.tileImprovements.register(new Barricade(at(5, 5), game.rules));

      return { ...setting, ...unitsIn(setting) };
    };

    it('should stop an enemy who steps on one, guarded or not', async (): Promise<void> => {
      const { player, at, go, make } = await barred(),
        tank = make(Tank, player, at(4, 5));

      go(tank, at(5, 5));
      expect(tank.tile()).to.equal(at(5, 5));
      expect(tank.moves().value()).to.equal(0);
    });

    it('should stop nobody at their own colony, where the land is nobody’s', async (): Promise<void> => {
      const setting = await setUp(),
        { game, player, enemy, at } = setting,
        { go, make } = unitsIn(setting);

      game.tileImprovements.register(
        new Colony(at(5, 5), player, game.rules),
        new Barricade(at(5, 5), game.rules)
      );

      const own = make(Tank, player, at(4, 5)),
        theirs = make(Tank, enemy, at(6, 5));

      go(own, at(5, 5));
      expect(own.moves().value()).to.be.greaterThan(0);
      go(own, at(5, 4));
      go(theirs, at(5, 5));
      expect(theirs.moves().value()).to.equal(0);
    });

    it('should let through their own, and whoever they let through', async (): Promise<void> => {
      const { game, player, enemy, at, go, make } = await barred(),
        own = make(Tank, enemy, at(5, 4));

      go(own, at(5, 5));
      expect(own.moves().value()).to.be.greaterThan(0);
      go(own, at(6, 5));

      makePeace(dependenciesOf(game), player, enemy);
      game
        .extension(agreements)
        .register(
          new Agreement(
            player,
            enemy,
            [
              new RightOfPassageTerm(player, enemy),
              new RightOfPassageTerm(enemy, player),
            ],
            20,
            1
          )
        );

      const guest = make(Tank, player, at(4, 5));

      go(guest, at(5, 5));
      expect(guest.moves().value()).to.be.greaterThan(0);
    });
  });

  describe('zones of control', (): void => {
    const coast = (x: number): any =>
      x >= 10 ? Sea : x >= 8 ? Coast : Grassland;

    it('should have a Missile Cruiser fire on ships and on land', async (): Promise<void> => {
      const setting = await setUp(coast),
        { player, enemy, at } = setting,
        { go, make } = unitsIn(setting);

      make(MissileCruiser, enemy, at(8, 5));

      const ship = make(Galley, player, at(9, 4)),
        next = make(Galley, player, at(9, 5));

      go(ship, at(9, 5));
      expect(ship.damage()).to.equal(1);
      // Once a turn.
      go(next, at(9, 6));
      expect(next.damage()).to.equal(0);

      const inland = await setUp(coast),
        ashore = unitsIn(inland),
        walker = ashore.make(Warrior, inland.player, inland.at(7, 4));

      ashore.make(MissileCruiser, inland.enemy, inland.at(8, 5));
      ashore.go(walker, inland.at(7, 5));
      expect(walker.damage()).to.equal(1);
    });

    it('should have Radar Artillery fire, but no tank on a ship', async (): Promise<void> => {
      const setting = await setUp(coast),
        { player, enemy, at } = setting,
        { go, make } = unitsIn(setting);

      make(RadarArtillery, enemy, at(3, 5));
      make(Tank, enemy, at(7, 5));

      const walker = make(Warrior, player, at(4, 4)),
        ship = make(Galley, player, at(8, 4));

      go(walker, at(4, 5));
      expect(walker.damage()).to.equal(1);
      go(ship, at(8, 5));
      expect(ship.damage()).to.equal(0);
    });

    it('should have a Coastal Fortress fire on passing ships it sees, once a turn', async (): Promise<void> => {
      const setting = await setUp(coast),
        { game, player, enemy, at, addCity } = setting,
        { go, make } = unitsIn(setting),
        city = addCity(enemy, 7, 5),
        told: unknown[] = [];

      game.engine.on('city:zone-shot', (...args: unknown[]) => told.push(args));

      const early = make(Galley, player, at(8, 4));

      go(early, at(8, 5));
      expect(early.damage()).to.equal(0);

      game.cityImprovements.register(new CoastalFortress(city, game.rules));

      const hidden = make(Submarine, player, at(8, 4)),
        ship = make(Galley, player, at(8, 4)),
        after = make(Galley, player, at(8, 4)),
        walker = make(Warrior, player, at(6, 4));

      go(hidden, at(8, 5));
      expect(hidden.damage()).to.equal(0);
      go(walker, at(6, 5));
      expect(walker.damage()).to.equal(0);
      go(ship, at(8, 5));
      expect(ship.damage()).to.equal(1);
      expect(told).to.eql([[city, ship]]);
      go(after, at(8, 5));
      expect(after.damage()).to.equal(0);
    });
  });

  it('should have those pillage who may', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, enemy, at, addCity } = setting,
      { make, offers } = unitsIn(setting),
      may = (Type: UnitType, tile = at(3, 5)): boolean =>
        offers(make(Type, player, tile), 'Pillage');

    game.tileImprovements.register(
      new Road(at(3, 5), game.rules),
      new Road(at(9, 5), game.rules)
    );
    expect([Scout, Explorer, Archer].map((Type) => may(Type))).to.eql([
      true,
      true,
      true,
    ]);
    expect([Flak, Catapult, Workers, Settlers].map((Type) => may(Type))).to.eql(
      [false, false, false, false]
    );

    // Whoever explores leaves a partner's land alone, but not an enemy's.
    addCity(enemy, 10, 5);
    drawBorders(game);
    expect(may(Explorer, at(9, 5))).to.equal(true);
    makePeace(dependenciesOf(game), player, enemy);
    expect(may(Explorer, at(9, 5))).to.equal(false);
  });

  it('should fly out of an Airport only who fits aboard', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, addCity } = setting,
      { make } = unitsIn(setting),
      [from, to] = [3, 10].map((x) => addCity(player, x, 5)),
      flies = (Type: UnitType): boolean =>
        make(Type, player, from.tile())
          .actions(to.tile())
          .some((action) => action.sourceClass().name === 'Airlift');

    [from, to].forEach((city) =>
      game.cityImprovements.register(new Airport(city, game.rules))
    );
    expect([Workers, Archer, Tank, Flak].map(flies)).to.eql([
      true,
      true,
      true,
      true,
    ]);
    expect([Settlers, Scout, Explorer, Catapult, ArmyUnit].map(flies)).to.eql([
      false,
      false,
      false,
      false,
      false,
    ]);
  });
});
