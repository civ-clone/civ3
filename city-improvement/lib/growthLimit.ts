import { CITY, TOWN } from '../../city/lib/size';
import City from '@civ-clone/core-city/City';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Game } from '@civ-clone/core-game';
import { activeBuildings } from './buildings';
import { buildingTable } from '../buildingTable';
import { hasFreshWater } from '../../world/lib/freshWater';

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
export const growthLimits: GrowthLimit[] = [TOWN, CITY].map((size) => ({
  size,
  needs: buildingTable.find(({ growsPast }) => growsPast === size)!.building,
}));

/**
 * What keeps a city from growing: a town needs fresh water or an Aqueduct to become a city, and a city a Hospital (or
 *  Shakespeare's Theatre) to become a metropolis. `null` while nothing does.
 */
export const growthLimit = (
  cityGrowth: CityGrowth,
  game: GrowthGame
): GrowthLimit | null => {
  const size = cityGrowth.size(),
    reached = growthLimits.filter((limit) => size >= limit.size);

  if (reached.length === 0) {
    return null;
  }

  const city: City = cityGrowth.city(),
    past = activeBuildings(city, game).map(({ entry }) => entry.growsPast);

  return (
    reached.find(
      (limit) =>
        !past.includes(limit.size) &&
        !(
          limit.size === TOWN &&
          hasFreshWater(city.tile(), game.terrainFeatures)
        )
    ) ?? null
  );
};

export default growthLimit;
