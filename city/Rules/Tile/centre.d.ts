import CityCreated from '@civ-clone/core-city/Rules/Created';
import Created from '@civ-clone/core-city-improvement/Rules/Created';
import Destroyed from '@civ-clone/core-city-improvement/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
import Grow from '@civ-clone/core-city-growth/Rules/Grow';
import Shrink from '@civ-clone/core-city-growth/Rules/Shrink';
import YieldModifier from '@civ-clone/core-world/Rules/YieldModifier';
/** The least a city's own tile gives, whatever it stands on, and the least commerce the capital's does. */
export declare const CENTRE_FOOD = 2,
  CENTRE_SHIELDS = 1,
  CENTRE_COMMERCE = 1,
  CAPITAL_COMMERCE = 4;
/** What a city's own tile gives, of what the tile would without it. */
export declare const centreYields: (
  { food, shields, commerce }: Record<'food' | 'shields' | 'commerce', number>,
  size: number,
  {
    capital,
    commercial,
    industrious,
    seafaringPort,
  }?: {
    capital?: boolean | undefined;
    commercial?: boolean | undefined;
    industrious?: boolean | undefined;
    seafaringPort?: boolean | undefined;
  }
) => [number, number, number];
type CentreGame = Pick<
  Game,
  | 'cities'
  | 'cityGrowth'
  | 'cityImprovements'
  | 'playerGovernments'
  | 'terrainFeatures'
>;
/** The food an Agricultural civilization's cities' own tiles give besides. */
export declare const AGRICULTURAL_FOOD = 1;
/** Before what a government takes off or adds, so Despotism's penalty counts what the city's own tile gives too. */
export declare const getRules: (
  game: CentreGame
) => (CityCreated | Created | Destroyed | Grow | Shrink | YieldModifier)[];
export default getRules;
