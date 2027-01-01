import { lookupActions } from '@civ-clone/base-strategy-ai/lib/actionLookup';
import { BuildMine, CleanPollution, ClearForest } from '../unit/Actions';
import { Crater, Mine, Road } from '../world/TileImprovements';
import {
  Forest,
  Grassland,
  Hills,
  Plains,
  Sea,
  Tundra,
} from '../world/Terrains';
import { setUp, Setting } from './lib/game';
import Action from '@civ-clone/core-unit/Action';
import { Airfield } from '../structures/Structures';
import { Client } from '@civ-clone/core-client/Client';
import { Settling } from '../computer-player/lib/settling';
import { LandWork, UNWORKED } from '../computer-player/lib/landWork';
import { workRate } from '@civ-clone/core-unit/workRate';
import Tile from '@civ-clone/core-world/Tile';
import WorkedTile from '@civ-clone/core-city/WorkedTile';
import { Electricity, ReplaceableParts } from '../science/Advances';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Unit from '@civ-clone/core-unit/Unit';
import { Workers } from '../unit/Units';
import { expect } from 'chai';
import { sharedJobs } from '../unit/Rules/Unit/shared-work';
import { workerJobs } from '../unit/Rules/Unit/movementCost';

describe('workers', function (): void {
  this.timeout(20000);

  const start = (unit: Unit, Job: typeof Action): void =>
      unit.action(
        unit
          .actions(unit.tile())
          .find((action) => action instanceof (Job as any))!
      ),
    turn = ({ game }: Setting, ...units: Unit[]): void => {
      game.turn.increment();
      units.forEach((unit) => {
        if (unit.busy()?.validate()) {
          unit.busy()!.process();
        }
      });
    },
    /** How many turns until they're all done. */
    turnsLeft = (setting: Setting, ...units: Unit[]): number => {
      let turns = 0;

      while (units.some((unit) => unit.busy() !== null) && turns < 50) {
        turns++;
        turn(setting, ...units);
      }

      return turns;
    },
    on = async (TerrainType: typeof Terrain) => {
      const setting = await setUp((x, y) =>
        x === 7 && y === 7 ? TerrainType : Grassland
      );

      setting.addCity(setting.player, 3, 3);

      return {
        setting,
        tile: setting.at(7, 7),
        worker: () =>
          new Workers(
            null,
            setting.player,
            setting.at(7, 7),
            setting.game.rules
          ),
      };
    };

  it('should share every job they have', (): void => {
    expect(sharedJobs.map(({ name }) => name).sort()).to.deep.equal(
      workerJobs
        .map(([{ name }]) =>
          name.replace(/^(Build|Clean|Clear|Plant)/, '$1ing')
        )
        .sort()
    );
  });

  it('should be done sooner for each other one there', async (): Promise<void> => {
    const turns = [];

    for (const workers of [1, 2, 3]) {
      const { setting, worker } = await on(Hills),
        units = Array.from({ length: workers }, worker);

      units.forEach((unit) => start(unit, BuildMine));
      turns.push(turnsLeft(setting, ...units));
    }

    expect(turns).to.deep.equal([12, 6, 4]);
  });

  it('should be twice as fast from when their player learns how, whether or not they are told again', async (): Promise<void> => {
    const turns = [];

    for (const again of [false, true]) {
      const { setting, worker } = await on(Hills),
        unit = worker();

      start(unit, BuildMine);

      for (let i = 0; i < 5; i++) {
        turn(setting, unit);
      }

      setting.game.playerResearch
        .getByPlayer(setting.player)
        .addAdvance(ReplaceableParts);

      if (again) {
        unit.activate();
        unit.moves().set(unit.movement().value());
        start(unit, BuildMine);
      }

      turns.push(turnsLeft(setting, unit));
    }

    // Of the 24 there were to do, and the 2 as they were told to, 14 are left; 4 of it goes each turn. Told again, it's
    //  less this turn's, which is done already.
    expect(turns).to.deep.equal([4, 4]);
  });

  it('should have the computer think of a job as so much work, whoever does it', async (): Promise<void> => {
    const { game, player, at, addCity } = await setUp(() => Hills);

    addCity(player, 3, 3);

    const [mine] = new LandWork(game).jobs(at(4, 4), player),
      worker = new Workers(null, player, at(4, 4), game.rules);

    expect([mine.improvement, mine.turns]).to.deep.equal(['mine', 24]);
    expect(workRate(worker, game.rules)).to.equal(2);
  });

  it('should have the computer, and whoever is on Automate, clear a crater', async (): Promise<void> => {
    const { game, player, at, addCity } = await setUp(() => Grassland),
      tile = at(4, 4),
      cleaning = () =>
        new LandWork(game)
          .jobs(tile, player)
          .filter(({ action }) => action === 'cleanPollution');

    addCity(player, 3, 3);
    expect(cleaning()).to.eql([]);
    new Crater(tile, game.rules);
    expect(cleaning().map(({ value }) => value > 0)).to.eql([true]);

    const worker = new Workers(null, player, tile, game.rules);

    expect(lookupActions(worker.actions(tile)).cleanPollution).to.be.instanceOf(
      CleanPollution
    );
  });

  it('should stop clearing a forest the world has lost meanwhile', async (): Promise<void> => {
    const { setting, tile, worker } = await on(Tundra),
      units = [worker(), worker()];

    tile.setTerrain(new Forest());
    units.forEach((unit) => start(unit, ClearForest));
    expect(setting.game.pendingEffects.length).to.equal(2);
    tile.setTerrain(new Grassland());
    expect(
      units.map((unit) => [unit.busy() === null, unit.active()])
    ).to.deep.equal([
      [true, true],
      [true, true],
    ]);
    expect(setting.game.pendingEffects.length).to.equal(0);
    turn(setting, ...units);
    expect(tile.terrain() instanceof Tundra).to.equal(true);
  });

  describe('of a computer player', (): void => {
    const land = async (
      TerrainType: typeof Terrain,
      [x, y]: [number, number] = [4, 4],
      isSea: (x: number) => boolean = () => false
    ) => {
      const setting = await setUp((x) => (isSea(x) ? Sea : TerrainType)),
        { game, player, at, addCity } = setting,
        city = addCity(player, 3, 3),
        work = new LandWork(game),
        [used, unused] = [at(x, y), at(2, 2)];

      // No rivers, and nothing to join up.
      game.terrainFeatures.unregister(...game.terrainFeatures.entries());
      game.workedTiles.unregister(...game.workedTiles.getByCity(city));
      game.workedTiles.register(new WorkedTile(used, city));

      return {
        ...setting,
        used,
        unused,
        work,
        may: (tile: Tile, job: string): boolean =>
          work.allows(tile, player, job),
        values: (tile: Tile) =>
          Object.fromEntries(
            work
              .jobs(tile, player)
              .map(({ improvement, value }) => [improvement, value])
          ),
      };
    };

    it('should want no irrigation where there’s no water for it', async (): Promise<void> => {
      const { game, player, used, may, values } = await land(Plains),
        both = () => [may(used, 'irrigation'), 'irrigation' in values(used)],
        research = game.playerResearch.getByPlayer(player);

      expect(both()).to.deep.equal([false, false]);
      research.addAdvance(Electricity);
      expect(both()).to.deep.equal([true, true]);
    });

    it('should want a road for the trade it brings, and most where somebody works', async (): Promise<void> => {
      const { game, used, unused, values } = await land(Hills);

      expect(values(used).road).to.equal(1);
      expect(values(unused).road).to.equal(UNWORKED);
      new Road(used, game.rules);
      expect('road' in values(used)).to.equal(false);
    });

    it('should see to the land in use before roads across the rest', async (): Promise<void> => {
      const { game, player, used, unused, may } = await land(Hills),
        roads = () => [may(used, 'road'), may(unused, 'road')];

      expect(roads()).to.deep.equal([true, false]);

      // Somebody is on their way with it.
      const worker = new Workers(null, player, used, game.rules);

      game.turn.increment();
      expect(roads()).to.deep.equal([true, true]);
      worker.destroy();
      game.turn.increment();
      expect(roads()).to.deep.equal([true, false]);
      new Mine(used, game.rules);
      game.turn.increment();
      expect(roads()).to.deep.equal([true, true]);
    });

    it('should not wait for land nobody can walk to, nor where nothing may be built', async (): Promise<void> => {
      const across = await land(Hills, [5, 3], (x) => x === 4 || x > 13);

      expect(across.may(across.used, 'mine')).to.equal(true);
      expect(across.may(across.unused, 'road')).to.equal(true);

      const here = await land(Hills);

      expect(here.may(here.unused, 'road')).to.equal(false);
      new Airfield(here.used, here.player, here.game.rules);
      here.game.turn.increment();
      expect(here.may(here.unused, 'road')).to.equal(true);
      expect(here.may(here.used, 'mine')).to.equal(false);
    });

    it('should leave a person’s own on Automate to build roads', async (): Promise<void> => {
      const { game, player, unused, may } = await land(Hills);

      expect(may(unused, 'road')).to.equal(false);
      game.clients.register(new Client(player));
      expect(may(unused, 'road')).to.equal(true);
    });

    it('should be one and a half for each city, and one more', async (): Promise<void> => {
      const { game, player, addCity } = await land(Hills),
        settling = new Settling(game);

      expect(settling.workersWanted(player)).to.equal(3);
      addCity(player, 8, 8);
      expect(settling.workersWanted(player)).to.equal(4);
    });
  });
});
