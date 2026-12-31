import { mayHurry, obeys } from '../../../city-orders/lib/hurry';
import { buyCost, linearBuyCost } from '@civ-clone/base-treasury/lib/buy';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../Yields';
import Spend from '@civ-clone/core-treasury/Rules/Spend';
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
    new Criterion(mayHurry),
    new Criterion(
      (cityBuild: CityBuild): boolean =>
        governmentOf(cityBuild.city().player(), game).hurriesWith === 'gold' &&
        obeys(cityBuild.city(), game)
    ),
    new Effect(buyCost(Gold, linearBuyCost(GOLD_A_SHIELD), EMPTY_BOX))
  ),
];

export default getRules;
