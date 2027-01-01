import {
  Desert,
  FloodPlain,
  Hills,
  Jungle,
  Mountains,
  Plains,
  Swamp,
  Tundra,
  Volcano,
} from '../world/Terrains';
import { Game } from '@civ-clone/core-game';
import PickGenerator from '@civ-clone/core-world-generator/Rules/PickGenerator';
import { River } from '../world/TerrainFeatures';
import World from '@civ-clone/core-world/World';
import { expect } from 'chai';
import placeResources from '../world/lib/placeResources';
import { resourceTable } from '../resources/resourceTable';
import { setUp } from './lib/game';
import { newGameSizes } from '../world/WorldSizes';
import { register } from '../world/registerRules';
import { worldChoices } from '@civ-clone/core-world-generator/Rules/WorldChoices';

type Setting = -1 | 0 | 1;

const middling = {
  landMass: 0,
  landForm: 0,
  climate: 0,
  temperature: 0,
  worldAge: 0,
};

/** A world of `size` from `seed`, as the game's options would have it, once its rivers and resources are there. */
const make = async (
  seed: number,
  options: { [key: string]: Setting } = {},
  size: string = 'normal'
) => {
  const game = new Game(),
    { width, height, topologyId } = newGameSizes()
      .filter((option) => option.key() === size)
      .map((option) => ({
        width: option.width(),
        height: option.height(),
        topologyId: 'staggered-iso',
      }))[0];

  register(game);
  game.rng.restore(seed, 0);
  Object.entries({ ...middling, ...options }).forEach(([name, value]) =>
    game.engine.setOption(name, value)
  );

  const [Generator] = game.rules.process(PickGenerator) as any[],
    world = new World(new Generator(height, width, { topologyId }), game.rules);

  await world.build();

  const land = world.filter((tile) => tile.isLand()),
    share = (...types: any[]): number =>
      land.filter((tile) =>
        types.some((TerrainType) => tile.terrain() instanceof TerrainType)
      ).length / land.length;

  return {
    land: land.length / (width * height),
    share,
    rivers:
      land.filter((tile) =>
        game.terrainFeatures
          .getByTerrain(tile.terrain())
          .some((feature) => feature instanceof River)
      ).length / land.length,
    world,
  };
};

/** The mean of `measure` over a few worlds. */
const mean = async (
  options: { [key: string]: Setting },
  measure: (world: Awaited<ReturnType<typeof make>>) => number,
  size?: string
): Promise<number> => {
  let total = 0;

  for (let seed = 1; seed <= 6; seed++) {
    total += measure(await make(seed, options, size));
  }

  return total / 6;
};

describe('random worlds', function (): void {
  this.timeout(120000);

  it('should offer how much land there is and how it lies, climate, temperature and age', (): void => {
    const game = new Game();

    register(game);
    expect(worldChoices(game.rules).map(({ key }) => key)).to.eql([
      'landMass',
      'landForm',
      'climate',
      'temperature',
      'worldAge',
    ]);
  });

  it('should be playable at every size', async (): Promise<void> => {
    for (const size of newGameSizes().map((option) => option.key())) {
      const land = await mean({}, (world) => world.land, size),
        rivers = await mean({}, (world) => world.rivers, size),
        mountains = await mean(
          {},
          ({ share }) => share(Mountains, Volcano),
          size
        );

      if (process.env.MEASURE) {
        console.log(size, land, rivers, mountains);
      }

      expect(land, size).to.be.within(0.25, 0.4);
      expect(rivers, size).to.be.greaterThan(0.04);
      expect(mountains, size).to.be.lessThan(0.2);
    }
  });

  it('should have every strategic resource, even where none of the land it lies on is left', async (): Promise<void> => {
    const { game, at } = await setUp(),
      world = at(0, 0).map() as World;

    placeResources(world, game.terrainFeatures, game.rng);

    const laid = world
      .entries()
      .flatMap((tile) => game.terrainFeatures.getByTerrain(tile.terrain()));

    expect(
      resourceTable
        .filter(({ kind }) => kind === 'strategic')
        .filter(
          ({ resource }) => !laid.some((feature) => feature instanceof resource)
        )
        .map(({ resource }) => resource.name)
    ).to.eql([]);
  });

  it('should have more land where more is asked for', async (): Promise<void> => {
    const land = [
      await mean({ landMass: -1 }, (world) => world.land),
      await mean({ landMass: 0 }, (world) => world.land),
      await mean({ landMass: 1 }, (world) => world.land),
    ];

    if (process.env.MEASURE) {
      console.log(land);
    }

    expect(land[0]).to.be.lessThan(land[1]);
    expect(land[1]).to.be.lessThan(land[2]);
  });

  it('should be desert where it is dry, and jungle and marsh where it is wet', async (): Promise<void> => {
    const dry = ({ share }: any) => share(Desert, FloodPlain, Plains),
      wet = ({ share }: any) => share(Jungle, Swamp);

    expect(await mean({ climate: -1 }, dry)).to.be.greaterThan(
      await mean({ climate: 1 }, dry)
    );
    expect(await mean({ climate: -1 }, wet)).to.be.lessThan(
      await mean({ climate: 1 }, wet)
    );
  });

  it('should have more Tundra where it is cool', async (): Promise<void> => {
    const tundra = ({ share }: any) => share(Tundra);

    expect(await mean({ temperature: -1 }, tundra)).to.be.greaterThan(
      await mean({ temperature: 1 }, tundra)
    );
  });

  it('should be rougher when it is young', async (): Promise<void> => {
    const rough = ({ share }: any) => share(Hills, Mountains, Volcano),
      young = await mean({ worldAge: -1 }, rough),
      old = await mean({ worldAge: 1 }, rough);

    if (process.env.MEASURE) {
      console.log(young, old);
    }

    expect(young).to.be.greaterThan(old);
  });
});
