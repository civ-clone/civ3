import CanJoinCity from '@civ-clone/base-unit-action-join-city/Rules/CanJoinCity';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { GrowthGame } from '../../../city-improvement/lib/growthLimit';
export type JoinCityGame = GrowthGame & Pick<Game, 'cityGrowth'>;
/** Whether `city` is as large as it can be without the building it needs, so that nobody can join it. */
export declare const tooLargeToJoin: (
  city: City,
  game: JoinCityGame
) => boolean;
export declare const getRules: (game: JoinCityGame) => CanJoinCity[];
export default getRules;
