import { declareWar } from '../../diplomacy/lib/declareWar';
import { dependenciesOf } from '../../diplomacy/registerRules';
import '../../index';
import { Contact } from '../../diplomacy/Interactions';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import { Game, defaultGame } from '@civ-clone/core-game';
import Generator from '@civ-clone/core-world-generator/Generator';
import { Grassland, Sea } from '../../world/Terrains';
import Player from '@civ-clone/core-player/Player';
import { addPlayer } from '../../player/lib/addPlayer';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';

import World from '@civ-clone/core-world/World';
import { createRng } from '@civ-clone/core-random/Rng';
import { existsSync, readdirSync } from 'fs';
import { join } from 'path';

const root = join(__dirname, '../..'),
  size = 20;

class MapGenerator extends Generator {
  constructor(private terrain: (x: number, y: number) => typeof Terrain) {
    super(size, size);
  }

  generate(): Promise<Terrain[]> {
    return Promise.resolve(
      Array.from(
        { length: size * size },
        (_, index): Terrain =>
          new (this.terrain(index % size, Math.floor(index / size)))()
      )
    );
  }
}

export interface Setting {
  game: Game;
  player: Player;
  enemy: Player;
  at: (x: number, y: number) => Tile;
  addPlayer: () => Player;
  /** `lives` has it live on what its citizens work: it has nothing from the land otherwise, and goes hungry. */
  addCity: (
    player: Player,
    x: number,
    y: number,
    citizens?: number,
    lives?: boolean
  ) => City;
  /** Decides what `game.rng` gives from now on. */
  roll: (value: number) => void;
  /** The same, one after another, and then the last for ever. */
  rollEach: (...values: number[]) => void;
}

/**
 * A game of its own with every area's rules, on a world that is land west of column 14 and sea from it (or
 *  `terrain`'s), and two civilizations at war.
 */
export const setUp = async (
  terrain: (x: number, y: number) => typeof Terrain = (x) =>
    x >= 14 ? Sea : Grassland
): Promise<Setting> => {
  let rolled = [0];

  const game = new Game({
    rng: Object.assign(
      () => (rolled.length > 1 ? rolled.shift()! : rolled[0]),
      createRng(1)
    ),
  });

  readdirSync(root)
    .filter((area) => existsSync(join(root, area, 'registerRules.ts')))
    .sort()
    .forEach((area) => {
      const { register } = require(join(root, area, 'registerRules'));

      register?.(game);
    });

  const world = new World(
    new MapGenerator(terrain),
    game.rules,
    game.landMasses
  );

  await world.build();

  // From the game the areas were loaded into, as each registers its civilizations and leaders with that alone.
  (
    [
      'civilizations',
      'leaders',
      'traits',
      'advances',
      'governments',
      'availableCityBuildItems',
    ] as any[]
  )
    .filter((slot) => (game as any)[slot]?.length === 0)
    .forEach((slot) =>
      (game as any)[slot].register(...(defaultGame as any)[slot].entries())
    );

  const player = addPlayer(game, world),
    enemy = addPlayer(game, world);

  // They meet in peace, and go to war.
  game.interactions.register(new Contact(player, enemy, game.rules));
  declareWar(dependenciesOf(game), player, enemy);

  return {
    game,
    player,
    enemy,
    at: (x, y) => world.get(x, y),
    addPlayer: () => addPlayer(game, world),
    addCity: (owner, x, y, citizens = 1, lives = false) => {
      const city = new City(
        owner,
        world.get(x, y),
        `${x}-${y}`,
        game.rules,
        ...(lives ? [game.workedTiles] : [])
      );

      if (!game.cities.entries().includes(city)) {
        game.cities.register(city);
      }

      if (!game.cityGrowth.filter((g) => g.city() === city).length) {
        game.cityGrowth.register(new CityGrowth(city, game.rules));
      }

      if (!game.cityBuilds.filter((b) => b.city() === city).length) {
        game.cityBuilds.register(
          new CityBuild(city, game.availableCityBuildItems, game.rules)
        );
      }

      const growth = game.cityGrowth.getByCity(city);

      while (growth.size() < citizens) {
        growth.grow();
      }

      return city;
    },
    roll: (value) => {
      rolled = [value];
    },
    rollEach: (...values) => {
      rolled = values;
    },
  };
};
