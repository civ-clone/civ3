import {
  CityGrowthRegistry,
  instance as cityGrowthRegistryInstance,
} from '@civ-clone/core-city-growth/CityGrowthRegistry';
import {
  CityImprovementRegistry,
  instance as cityImprovementRegistryInstance,
} from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import {
  TileImprovementRegistry,
  instance as tileImprovementRegistryInstance,
} from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { NuclearPlant } from '../CityImprovements';
import { Pollution } from '../../world/TileImprovements';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import { instance as rngInstance } from '@civ-clone/core-random';

export interface MeltdownDependencies {
  cityGrowthRegistry?: CityGrowthRegistry;
  cityImprovementRegistry?: CityImprovementRegistry;
  cityRegistry?: CityRegistry;
  engine?: Engine;
  randomNumberGenerator?: () => number;
  ruleRegistry?: RuleRegistry;
  tileImprovementRegistry?: TileImprovementRegistry;
}

/** How often, in each turn of disorder, a Nuclear Plant melts down: as often as a riot destroys any building. */
export const MELTDOWN_ODDS = 1 / 5;

/**
 * A Nuclear Plant's meltdown in `city`: half the people of the city, and of any beside it, are lost, and each tile of land
 *  there without a city is polluted 2 times in 3. Then the plant is gone.
 */
export const meltdown = (
  city: City,
  {
    cityGrowthRegistry = cityGrowthRegistryInstance,
    cityImprovementRegistry = cityImprovementRegistryInstance,
    cityRegistry = cityRegistryInstance,
    engine = engineInstance,
    randomNumberGenerator = rngInstance,
    ruleRegistry = ruleRegistryInstance,
    tileImprovementRegistry = tileImprovementRegistryInstance,
  }: MeltdownDependencies = {}
): void => {
  const plants = cityImprovementRegistry
      .getByCity(city)
      .filter(
        (improvement: CityImprovement): boolean =>
          improvement instanceof NuclearPlant
      ),
    cause = plants[0] ?? null,
    area = [city.tile(), ...city.tile().getNeighbours()];

  engine.emit('city:nuclear-meltdown', city);

  area.forEach((tile: Tile): void => {
    const cityThere = cityRegistry.getByTile(tile);

    if (cityThere === null) {
      return;
    }

    const cityGrowth = cityGrowthRegistry.getByCity(cityThere),
      loss = Math.floor(cityGrowth.size() / 2);

    for (let i = 0; i < loss; i++) {
      cityGrowth.shrink(cause);
    }
  });

  area
    .filter(
      (tile: Tile): boolean =>
        tile.isLand() &&
        cityRegistry.getByTile(tile) === null &&
        !tileImprovementRegistry
          .getByTile(tile)
          .some(
            (improvement: TileImprovement): boolean =>
              improvement instanceof Pollution
          )
    )
    .forEach((tile: Tile): void => {
      if (randomNumberGenerator() >= 2 / 3) {
        return;
      }

      // Building it processes `Built`, which puts it on the tile.
      new Pollution(tile, ruleRegistry);
    });

  plants.forEach((plant: CityImprovement): void => plant.destroy());
};

export default meltdown;
