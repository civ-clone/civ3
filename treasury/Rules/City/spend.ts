import {
  buyCost,
  isBuying,
  linearBuyCost,
} from '@civ-clone/base-treasury/lib/buy';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../Yields';
import { SmallWonder } from '../../../wonder/SmallWonders';
import Spend from '@civ-clone/core-treasury/Rules/Spend';
import Unit from '@civ-clone/core-unit/Unit';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { civilDisorder } from '../../../city-happiness/lib/cityStatus';
import resisting from '../../../culture/lib/resisting';
import governmentOf from '../../../government/lib/governmentOf';

/** What each shield still missing costs, and how many times that while there are none in the box. */
export const GOLD_A_SHIELD = 4;
export const EMPTY_BOX = 2;

/**
 * Hurrying what a city builds with gold, under a government that does so: a unit or a building, never a Wonder of either
 *  kind or a part of the spaceship, and never in a city in disorder or one where anybody resists.
 */
export const getRules = (
  game: Pick<Game, 'extension' | 'pendingEffects' | 'playerGovernments'>
): Spend[] => [
  new Spend(
    'civ3-treasury:city/spend/hurry',
    new Criterion(
      (cityBuild: CityBuild): boolean =>
        isBuying(cityBuild, Unit) ||
        (isBuying(cityBuild, CityImprovement) &&
          !isBuying(cityBuild, Wonder) &&
          !isBuying(cityBuild, SmallWonder))
    ),
    new Criterion(
      (cityBuild: CityBuild): boolean =>
        governmentOf(cityBuild.city().player(), game).hurriesWith === 'gold' &&
        civilDisorder(cityBuild.city(), game.pendingEffects) === null &&
        resisting(cityBuild.city(), game) === 0
    ),
    new Effect(buyCost(Gold, linearBuyCost(GOLD_A_SHIELD), EMPTY_BOX))
  ),
];

export default getRules;
