import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Game } from '@civ-clone/core-game';
export type GrowthGame = Pick<
  Game,
  'cityImprovements' | 'landMasses' | 'playerResearch' | 'terrainFeatures'
>;
export interface GrowthLimit {
  /** The size it is held at, which it may be past already, and the building it needs. */
  size: number;
  needs: typeof CityImprovement;
}
/** The sizes a city is held at, and the building that lets it grow past each. */
export declare const growthLimits: GrowthLimit[];
/**
 * What keeps a city from growing: a town needs fresh water or an Aqueduct to become a city, and a city a Hospital (or
 *  Shakespeare's Theatre) to become a metropolis. `null` while nothing does.
 */
export declare const growthLimit: (
  cityGrowth: CityGrowth,
  game: GrowthGame
) => GrowthLimit | null;
export default growthLimit;
