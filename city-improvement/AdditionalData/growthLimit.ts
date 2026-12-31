import { GrowthGame, growthLimit } from '../lib/growthLimit';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import { GrowthLimitData } from '@civ-clone/base-city-growth-limit/lib/growthLimit';

/** What the city needs before it can grow past its size, so a renderer can say so. `null` when nothing holds it back. */
export const getAdditionalData = (game: GrowthGame): AdditionalData[] => [
  new AdditionalData(
    CityGrowth,
    'limit',
    (cityGrowth: CityGrowth): GrowthLimitData | null => {
      const limit = growthLimit(cityGrowth, game);

      return limit && { size: limit.size, needs: limit.needs.name };
    }
  ),
];

export default getAdditionalData;
