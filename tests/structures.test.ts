import {
  AdvancedFlight,
  Construction,
  Engineering,
  Flight,
  Masonry,
} from '../science/Advances';
import { Airfield, Outpost, RadarTower } from '../structures/Structures';
import { Airlift } from '@civ-clone/base-unit-action-airlift/Airlift';
import { Airport } from '../city-improvement/CityImprovements';
import { Attack, Defence } from '@civ-clone/core-unit/Yields';
import {
  Barricade,
  Fortress,
  Mine,
  Pollution,
  Road,
} from '../world/TileImprovements';
import {
  Bomber,
  Cavalry,
  Helicopter,
  Infantry,
  Paratrooper,
  Settlers,
  Spearman,
  Transport,
  Warrior,
  Workers,
} from '../unit/Units';
import {
  BuildAirfield,
  BuildOutpost,
  BuildRadarTower,
} from '../structures/Actions';
import {
  BuildBarricade,
  BuildFortress,
  BuildMine,
  BuildRoad,
  CleanPollution,
  ClearForest,
  Fortify,
  Move,
  Pillage,
} from '../unit/Actions';
import Stowed from '@civ-clone/base-unit-action-embark/Busy/Stowed';
import { FloodPlain, Forest, Grassland, Hills, Sea } from '../world/Terrains';
import { canSee } from '../bombard/lib/sight';
import CanEnter from '@civ-clone/core-unit/Rules/CanEnter';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Game, defaultGame } from '@civ-clone/core-game';
import { Paradrop } from '@civ-clone/base-unit-action-paradrop/Paradrop';
import Player from '@civ-clone/core-player/Player';
import Rebase from '../bombard/Rebase';
import Strength from '@civ-clone/core-unit/Rules/Strength';
import Tile from '@civ-clone/core-world/Tile';
import { UNIT_DISEASE_CHANCE } from '../nature/lib/disease';
import Unit from '@civ-clone/core-unit/Unit';
import { defenceBonuses } from '../unit/Rules/Unit/strength';
import drawBorders from '../culture/lib/borders';
import { expect } from 'chai';
import { setUp } from './lib/game';

const order = (unit: Unit, to: Tile, Type: any): any =>
    unit.actions(to).find((action) => action instanceof Type),
  offered = (unit: Unit, to: Tile, Type: any): boolean =>
    order(unit, to, Type) !== undefined,
  know = (game: Game, player: Player, ...advances: any[]): void =>
    advances.forEach((advance) =>
      game.playerResearch.getByPlayer(player).addAdvance(advance)
    ),
  on = (game: Game, tile: Tile, Type: any): boolean =>
    game.tileImprovements
      .getByTile(tile)
      .some((improvement) => improvement instanceof Type);

const airports = (game: Game, ...cities: City[]): void =>
  cities.forEach((city) =>
    game.cityImprovements.register(new Airport(city, game.rules) as any)
  );

describe('structures', function (): void {
  this.timeout(20000);

  it('should be put up by Workers, who are used up, where the rules allow it', async (): Promise<void> => {
    const { game, player, enemy, at, addCity } = await setUp();

    addCity(player, 3, 5);
    addCity(enemy, 11, 5);
    drawBorders(game);

    const workersAt = (x: number, y: number): Unit =>
        new Workers(null, player, at(x, y), game.rules),
      mayPutUp = (x: number, y: number): boolean[] => {
        const workers = workersAt(x, y);

        return [BuildOutpost, BuildRadarTower, BuildAirfield].map((Type) =>
          offered(workers, at(x, y), Type)
        );
      };

    expect(mayPutUp(4, 5), 'without the advances').to.eql([
      false,
      false,
      false,
    ]);
    know(game, player, Masonry, AdvancedFlight, Flight);
    expect(mayPutUp(4, 5), 'at home').to.eql([true, true, true]);
    expect(mayPutUp(7, 12), 'in nobody’s land').to.eql([true, false, true]);
    expect(mayPutUp(10, 5), 'in somebody else’s').to.eql([false, false, false]);
    expect(mayPutUp(3, 5), 'in a city').to.eql([false, false, false]);

    new Mine(at(4, 5), game.rules);
    expect(mayPutUp(4, 5), 'by a mine').to.eql([true, true, false]);

    const workers = workersAt(4, 5);

    workers.action(order(workers, at(4, 5), BuildOutpost));
    expect(workers.destroyed()).to.equal(true);
    expect(on(game, at(4, 5), Outpost)).to.equal(true);
    expect(mayPutUp(4, 5), 'by another').to.eql([false, false, false]);
  });

  it('should see further from an Outpost, and further still from a hill', async (): Promise<void> => {
    const { game, player, enemy, at } = await setUp((x, y) =>
      x >= 14 ? Sea : x === 6 && y === 12 ? Hills : Grassland
    );

    new Outpost(at(6, 5), player, game.rules);
    new Outpost(at(6, 12), player, game.rules);

    const seen = (x: number, y: number): boolean[] => [
      canSee(player, at(x, y), game),
      game.playerWorlds.getByPlayer(player).includes(at(x, y)),
      canSee(enemy, at(x, y), game),
    ];

    expect(seen(8, 5)).to.eql([true, true, false]);
    expect(seen(9, 5)).to.eql([false, false, false]);
    expect(seen(9, 12)).to.eql([true, true, false]);
    expect(seen(10, 12)).to.eql([false, false, false]);
  });

  it('should help its player’s units near a Radar Tower once, attacked or attacking', async (): Promise<void> => {
    const { game, player, enemy, at } = await setUp(),
      attacker = new Warrior(null, player, at(5, 5), game.rules),
      defender = new Spearman(null, enemy, at(6, 5), game.rules),
      strengths = (): number[] => {
        const attack = new Attack(attacker.attack().value()),
          defence = new Defence(defender.defence().value());

        game.rules.process(Strength, attacker, defender, attack, defence);

        return [attack.value(), defence.value()];
      },
      [attack, defence] = strengths();

    new RadarTower(at(3, 5), player, game.rules);
    new RadarTower(at(3, 6), player, game.rules);
    expect(strengths()).to.eql([attack * 1.25, defence]);

    new RadarTower(at(8, 5), enemy, game.rules);
    expect(strengths()).to.eql([
      attack * 1.25,
      defence + defender.defence().value() * 0.25,
    ]);
  });

  it('should be lost to another’s borders, but an Airfield to be taken by those who can use it', async (): Promise<void> => {
    const { game, player, enemy, at, addCity } = await setUp();

    addCity(player, 3, 15);

    const site = at(10, 5),
      other = at(10, 6),
      field = new Airfield(site, player, game.rules),
      bomber = new Bomber(null, player, site, game.rules);

    new Outpost(other, player, game.rules);
    game.rules.process(End, game.turn);
    expect([on(game, site, Airfield), on(game, other, Outpost)]).to.eql([
      true,
      true,
    ]);

    know(game, enemy, Flight);
    addCity(enemy, 11, 5);
    drawBorders(game);
    game.rules.process(End, game.turn);
    expect([on(game, site, Airfield), on(game, other, Outpost)]).to.eql([
      true,
      false,
    ]);
    expect(field.player() === enemy).to.equal(true);
    expect(bomber.destroyed()).to.equal(true);
  });

  it('should base aircraft at an Airfield, and lose them with it', async (): Promise<void> => {
    const { game, player, enemy, at, addCity } = await setUp(),
      city = addCity(player, 3, 5),
      site = at(8, 5),
      bomber = new Bomber(null, player, city.tile(), game.rules);

    expect(offered(bomber, site, Rebase)).to.equal(false);
    new Airfield(site, enemy, game.rules);
    expect(offered(bomber, site, Rebase), 'an enemy’s').to.equal(false);

    const own = at(8, 8);

    new Airfield(own, player, game.rules);
    bomber.action(order(bomber, own, Rebase));
    expect(bomber.tile() === own).to.equal(true);

    const raider = new Warrior(null, enemy, at(8, 9), game.rules);

    new Settlers(null, enemy, at(1, 15), game.rules);
    raider.setTile(own);
    expect(offered(raider, own, Pillage)).to.equal(true);
    game.rules.process(
      require('@civ-clone/core-tile-improvement/Rules/Pillaged').default,
      own,
      game.tileImprovements.getByTile(own)[0]
    );
    expect(bomber.destroyed()).to.equal(true);
  });
});

describe('barricades', function (): void {
  this.timeout(20000);

  it('should be built on a Fortress, help twice as much and stop an enemy', async (): Promise<void> => {
    const { game, player, enemy, at, addCity } = await setUp(),
      tile = at(4, 5),
      workers = new Workers(null, player, tile, game.rules),
      defender = new Spearman(null, player, tile, game.rules),
      percent = (): number =>
        defenceBonuses(defender, null, game)
          .filter(([name]) => ['Fortress', 'Barricade'].includes(name))
          .reduce((total, [, value]) => total + value, 0);

    addCity(player, 3, 5);
    drawBorders(game);
    know(game, player, Construction);

    expect(offered(workers, tile, BuildBarricade)).to.equal(false);
    new Fortress(tile, game.rules);
    expect(percent()).to.equal(50);
    expect(offered(workers, tile, BuildBarricade)).to.equal(true);
    BuildBarricade.complete(order(workers, tile, BuildBarricade));
    expect(percent()).to.equal(100);
    expect(offered(workers, tile, BuildBarricade)).to.equal(false);

    defender.destroy();
    workers.destroy();
    [at(5, 5), tile].forEach((t) => new Road(t, game.rules));

    const rider = new Cavalry(null, enemy, at(5, 5), game.rules);

    rider.action(order(rider, tile, Move));
    expect(rider.tile() === tile).to.equal(true);
    expect(rider.moves().value()).to.equal(0);
  });
});

describe('going by air', function (): void {
  this.timeout(20000);

  it('should airlift one unit a turn between cities with an Airport', async (): Promise<void> => {
    const { game, player, at, addCity } = await setUp(),
      from = addCity(player, 3, 5),
      to = addCity(player, 10, 15),
      [first, second] = [0, 1].map(
        () => new Infantry(null, player, at(3, 5), game.rules)
      );

    airports(game, from);
    expect(offered(first, to.tile(), Airlift)).to.equal(false);
    airports(game, to);
    first.action(order(first, to.tile(), Airlift));
    expect(first.tile() === to.tile()).to.equal(true);
    expect(first.moves().value()).to.equal(0);
    expect(offered(second, to.tile(), Airlift)).to.equal(false);
  });

  it('should drop paratroopers from a city with an Airport, and never onto anybody at peace', async (): Promise<void> => {
    const { game, player, enemy, at, addCity, addPlayer } = await setUp(),
      home = addCity(player, 3, 5),
      third = addPlayer(),
      trooper = new Paratrooper(null, player, home.tile(), game.rules);

    addCity(enemy, 9, 9);
    addCity(third, 9, 2);
    drawBorders(game);

    expect(offered(trooper, at(6, 6), Paradrop)).to.equal(false);
    airports(game, home);
    expect(offered(trooper, at(6, 6), Paradrop)).to.equal(true);
    expect(offered(trooper, at(9, 8), Paradrop), 'an enemy’s land').to.equal(
      true
    );
    expect(offered(trooper, at(9, 9), Paradrop), 'a city').to.equal(false);
    expect(offered(trooper, at(9, 3), Paradrop), 'a neutral’s').to.equal(false);
    expect(offered(trooper, at(10, 6), Paradrop), 'too far').to.equal(false);
    expect(
      offered(
        new Infantry(null, player, home.tile(), game.rules),
        at(6, 6),
        Paradrop
      )
    ).to.equal(false);

    trooper.action(order(trooper, at(9, 8), Paradrop));
    expect(trooper.tile() === at(9, 8)).to.equal(true);
    expect(trooper.moves().value()).to.equal(0);
  });

  it('should drop nobody where no unit may go', async (): Promise<void> => {
    const { game, player, at, addCity } = await setUp(),
      home = addCity(player, 3, 5),
      [trooper, passenger] = [Paratrooper, Infantry].map(
        (UnitType) => new UnitType(null, player, home.tile(), game.rules)
      ),
      dropped = (unit: Unit): boolean => offered(unit, at(6, 6), Paradrop);

    airports(game, home);
    new Helicopter(null, player, home.tile(), game.rules);
    expect([trooper, passenger].map(dropped)).to.eql([true, true]);

    game.rules.register(
      new CanEnter(
        new Criterion((unit: Unit, to: Tile): boolean => to === at(6, 6)),
        new Effect((): boolean => false)
      )
    );
    expect([trooper, passenger].map(dropped)).to.eql([false, false]);
  });

  it('should have a Helicopter fly out three on foot a turn', async (): Promise<void> => {
    const { game, player, at, addCity } = await setUp(),
      home = addCity(player, 3, 5),
      men = [0, 1, 2, 3].map(
        () => new Infantry(null, player, home.tile(), game.rules)
      ),
      riders = new Cavalry(null, player, home.tile(), game.rules);

    expect(offered(men[0], at(8, 5), Paradrop)).to.equal(false);
    new Helicopter(null, player, home.tile(), game.rules);
    expect(offered(riders, at(8, 5), Paradrop)).to.equal(false);
    expect(offered(men[0], at(10, 5), Paradrop), 'too far').to.equal(false);

    men
      .slice(0, 3)
      .forEach((unit) => unit.action(order(unit, at(8, 5), Paradrop)));
    expect(men.map((unit) => unit.tile() === at(8, 5))).to.eql([
      true,
      true,
      true,
      false,
    ]);
    expect(offered(men[3], at(8, 5), Paradrop)).to.equal(false);

    game.turn.increment();
    expect(offered(men[3], at(8, 5), Paradrop)).to.equal(true);
  });
});

describe('units on land that breeds disease', function (): void {
  this.timeout(20000);

  it('should fall ill where they are dug in, but not in a city', async (): Promise<void> => {
    const { game, player, enemy, at, addCity, roll } = await setUp((x) =>
        x >= 14 ? Sea : FloodPlain
      ),
      city = addCity(player, 5, 5),
      [dug, awake, inside] = [at(8, 8), at(8, 10), city.tile()].map(
        (tile) => new Spearman(null, player, tile, game.rules)
      );

    new Settlers(null, enemy, at(1, 15), game.rules);
    roll(0.9);
    [dug, inside].forEach((unit) =>
      unit.action(order(unit, unit.tile(), Fortify))
    );
    // Digging in takes a turn.
    game.turn.increment();
    [dug, inside].forEach((unit) => unit.busy()?.process(unit));

    roll(UNIT_DISEASE_CHANCE);
    game.rules.process(End, game.turn);
    expect(dug.destroyed()).to.equal(false);

    roll(UNIT_DISEASE_CHANCE / 2);
    game.rules.process(End, game.turn);
    expect([dug, awake, inside].map((unit) => unit.destroyed())).to.eql([
      true,
      false,
      false,
    ]);
  });
});

describe('cargo', function (): void {
  this.timeout(20000);

  it('should take whoever is flown off a ship off it', async (): Promise<void> => {
    const { game, player, at, addCity } = await setUp(),
      home = addCity(player, 3, 5),
      away = addCity(player, 10, 15),
      ship = new Transport(
        null,
        player,
        home.tile(),
        game.rules,
        game.transports
      ),
      [lifted, dropped] = [0, 1].map(
        () => new Infantry(null, player, home.tile(), game.rules)
      );

    airports(game, home, away);
    new Helicopter(null, player, home.tile(), game.rules);
    [lifted, dropped].forEach((unit) => {
      ship.stow(unit);
      unit.setBusy(new Stowed());
      // The next turn: going aboard takes what moves it had.
      unit.moves().set(unit.movement());
    });
    lifted.action(order(lifted, away.tile(), Airlift));
    dropped.action(order(dropped, at(8, 5), Paradrop));

    expect(
      [lifted, dropped].map((unit) => [
        game.transports.hasUnit(unit),
        unit.busy() instanceof Stowed,
      ])
    ).to.eql([
      [false, false],
      [false, false],
    ]);
  });
});

describe('work that takes turns', function (): void {
  this.timeout(20000);

  it('should be owed to the unit’s own game, and be finished there', async (): Promise<void> => {
    const { game, player, enemy, at, addCity } = await setUp(),
      known = defaultGame.pendingEffects.entries().length;

    addCity(player, 3, 5);
    addCity(enemy, 12, 12);
    drawBorders(game);
    new Fortress(at(4, 5), game.rules);
    new Mine(at(13, 12), game.rules);
    know(game, player, Construction);

    const builder = new Workers(null, player, at(4, 5), game.rules),
      raider = new Warrior(null, player, at(13, 12), game.rules);

    builder.action(order(builder, at(4, 5), BuildBarricade));
    raider.action(order(raider, at(13, 12), Pillage));
    expect(game.pendingEffects.entries().length).to.equal(2);
    expect(defaultGame.pendingEffects.entries().length).to.equal(known);

    for (let turn = 0; turn < 20; turn++) {
      game.turn.increment();
      [builder, raider].forEach((unit) => {
        const busy = unit.busy();

        if (busy?.validate()) {
          busy.process();
        }
      });
    }

    expect(on(game, at(4, 5), Barricade)).to.equal(true);
    expect(on(game, at(13, 12), Mine)).to.equal(false);
    expect(game.pendingEffects.entries().length).to.equal(0);
  });

  it('should be so for whoever digs in, clears a forest or cleans up', async (): Promise<void> => {
    const { game, player, at, addCity } = await setUp((x, y) =>
        x >= 14 ? Sea : y === 6 ? Forest : Grassland
      ),
      known = defaultGame.pendingEffects.entries().length;

    addCity(player, 5, 5);
    drawBorders(game);
    know(game, player, Engineering);
    new Pollution(at(5, 4), game.rules);

    const worker = (tile: Tile): Unit =>
      new Workers(null, player, tile, game.rules);

    (
      [
        [new Spearman(null, player, at(4, 5), game.rules), Fortify],
        [worker(at(5, 6)), ClearForest],
        [worker(at(5, 4)), CleanPollution],
      ] as [Unit, any][]
    ).forEach(([unit, Type]) => unit.action(order(unit, unit.tile(), Type)));
    expect(game.pendingEffects.entries().length).to.equal(3);
    expect(defaultGame.pendingEffects.entries().length).to.equal(known);
  });
});

describe('an airfield', function (): void {
  this.timeout(20000);

  it('should not be landed at while an enemy stands on it, or be built beside', async (): Promise<void> => {
    const { game, player, enemy, at, addCity } = await setUp(),
      home = addCity(player, 3, 5),
      bomber = new Bomber(null, player, home.tile(), game.rules);

    new Airfield(at(9, 5), player, game.rules);
    expect(offered(bomber, at(9, 5), Rebase)).to.equal(true);

    const workers = new Workers(null, player, at(9, 5), game.rules);

    know(game, player, Construction);
    expect(
      [BuildMine, BuildFortress, BuildRoad].map((Type) =>
        offered(workers, at(9, 5), Type)
      )
    ).to.eql([false, false, true]);
    workers.destroy();

    new Warrior(null, enemy, at(9, 5), game.rules);
    expect(offered(bomber, at(9, 5), Rebase)).to.equal(false);
  });
});
