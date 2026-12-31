import { CityGrowthRegistry } from '@civ-clone/core-city-growth/CityGrowthRegistry';
import { CityImprovementRegistry } from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { Engine } from '@civ-clone/core-engine/Engine';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { TileImprovementRegistry } from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import City from '@civ-clone/core-city/City';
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
export declare const MELTDOWN_ODDS: number;
/**
 * A Nuclear Plant's meltdown in `city`: half the people of the city, and of any beside it, are lost, and each tile of land
 *  there without a city is polluted 2 times in 3. Then the plant is gone.
 */
export declare const meltdown: (
  city: City,
  {
    cityGrowthRegistry,
    cityImprovementRegistry,
    cityRegistry,
    engine,
    randomNumberGenerator,
    ruleRegistry,
    tileImprovementRegistry,
  }?: MeltdownDependencies
) => void;
export default meltdown;
