import City from '@civ-clone/core-city/City';
import { Gold } from '@civ-clone/library-city/Yields';
import RansackCity from '../barbarians/RansackCity';
import { Grassland } from '../world/Terrains';
import { Horseman } from '../unit/Units';
import barbarianPlayer from '../barbarians/lib/barbarianPlayer';
import { expect } from 'chai';
import Barbarians from '@civ-clone/base-goody-hut-barbarians/Rules/Barbarians';
import { BarbarianCamp } from '../barbarians/BarbarianCamp';
import CanEnter from '@civ-clone/core-unit/Rules/CanEnter';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import Start from '@civ-clone/core-turn-based-game/Rules/Start';
import Tile from '@civ-clone/core-world/Tile';
import { VILLAGE_BARBARIANS } from '../goody-hut/villageTable';
import { setUp } from './lib/game';
import worldOf from '../barbarians/lib/worldOf';

describe('barbarians at a city nobody defends', function (): void {
  this.timeout(20000);

  const raid = async (gold: number, shields: number, rolled: number = 0) => {
    const { game, player, at, addCity, roll } = await setUp(),
      city = addCity(player, 5, 5, 2),
      other = addCity(player, 12, 5, 2),
      barbarians = barbarianPlayer(game, worldOf(game)!),
      raider = new Horseman(null, barbarians, at(6, 5), game.rules),
      told: unknown[] = [],
      treasury = game.playerTreasuries.getByPlayerAndType(player, Gold),
      progress = game.cityBuilds.getByCity(city).progress();

    treasury.set(gold);
    progress.set(shields);
    game.engine.on('city:ransacked', (ransacked: City, by, lost) =>
      told.push([ransacked === city, by === barbarians, lost])
    );
    roll(rolled);

    const order = raider
      .actions(city.tile())
      .find((action) => action instanceof RansackCity);

    order?.perform();

    return {
      city,
      gold: treasury.value(),
      offered: order !== undefined,
      other,
      player,
      raider,
      shields: progress.value(),
      told,
    };
  };

  it('should make off with its share of the gold, and leave the city its player’s', async (): Promise<void> => {
    const { city, gold, offered, player, raider, shields, told } = await raid(
      100,
      7
    );

    expect(offered).to.equal(true);
    expect([gold, shields]).to.eql([60, 7]);
    expect(city.player() === player && !city.destroyed()).to.equal(true);
    expect(raider.destroyed()).to.equal(true);
    expect(told).to.eql([[true, true, { gold: 40, shields: 0 }]]);
  });

  it('should wreck what is being built instead, by chance or for want of gold', async (): Promise<void> => {
    for (const [held, rolled] of [
      [100, 0.9],
      [0, 0],
    ]) {
      const { gold, shields, told } = await raid(held, 7, rolled);

      expect([gold, shields]).to.eql([held, 0]);
      expect(told).to.eql([[true, true, { gold: 0, shields: 7 }]]);
    }
  });

  it('should take nothing from a city that has nothing', async (): Promise<void> => {
    const { city, gold, raider, told } = await raid(0, 0);

    expect(gold).to.equal(0);
    expect([city.destroyed(), raider.destroyed()]).to.eql([false, true]);
    expect(told).to.eql([[true, true, { gold: 0, shields: 0 }]]);
  });
});

describe('barbarians where no unit may be', function (): void {
  this.timeout(20000);

  // As the Natural Wonders add-on has its wonders.
  const withWonders = async (isWonder: (tile: Tile) => boolean) => {
    const set = await setUp(),
      { game } = set;

    // Nobody raids a world with nothing on it.
    set.addCity(set.player, 2, 2, 1);
    game.rules.register(
      new CanEnter(
        new Criterion((unit, to: Tile): boolean => isWonder(to)),
        new Effect((): boolean => false)
      )
    );

    return {
      ...set,
      barbarians: (): Tile[] =>
        game.units
          .getByPlayer(barbarianPlayer(game, worldOf(game)!))
          .map((unit) => unit.tile()),
    };
  };

  it('should come out of a village on the other tiles beside it', async (): Promise<void> => {
    const wonders: Tile[] = [],
      { at, barbarians, game } = await withWonders((tile) =>
        wonders.includes(tile)
      ),
      village = at(5, 5),
      around = village.getNeighbours();

    wonders.push(...around.slice(0, around.length - VILLAGE_BARBARIANS));
    game.rules.process(Barbarians, new GoodyHut(village), undefined as any);

    expect(barbarians().length).to.equal(VILLAGE_BARBARIANS);
    expect(barbarians().some((tile) => wonders.includes(tile))).to.equal(false);
  });

  it('should not camp there, as they do elsewhere', async (): Promise<void> => {
    const camped = async (wonders: boolean) => {
      const { barbarians, game, roll } = await withWonders(() => wonders);

      roll(0);
      game.turn.set(50);
      game.rules.process(Start, game.turn);

      return [
        game.tileImprovements.filter((one) => one instanceof BarbarianCamp)
          .length,
        barbarians().length,
      ];
    };

    expect([await camped(false), await camped(true)]).to.eql([
      [1, 1],
      [0, 0],
    ]);
  });

  it('should put to sea from an island on water a ship may be on', async (): Promise<void> => {
    const wonders: Tile[] = [],
      { at, barbarians, game, roll } = await withWonders((tile) =>
        wonders.includes(tile)
      ),
      island = at(17, 10);

    island.setTerrain(new Grassland());
    new BarbarianCamp(island, game.rules);
    wonders.push(...island.getNeighbours().slice(0, 3));
    game.turn.set(50);
    // The camp sends somebody, and no other appears.
    roll(0.09);
    game.rules.process(Start, game.turn);

    const expected = island.getNeighbours()[3];

    expect(barbarians().map((tile) => tile === expected)).to.eql([true, true]);
  });
});
