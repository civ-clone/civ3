import CanJoinCity from '@civ-clone/base-unit-action-join-city/Rules/CanJoinCity';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import growthLimit, {
  GrowthGame,
} from '../../../city-improvement/lib/growthLimit';

export type JoinCityGame = GrowthGame & Pick<Game, 'cityGrowth'>;

/** Whether `city` is as large as it can be without the building it needs, so that nobody can join it. */
export const tooLargeToJoin = (city: City, game: JoinCityGame): boolean =>
  growthLimit(game.cityGrowth.getByCity(city), game) !== null;

export const getRules = (game: JoinCityGame): CanJoinCity[] => [
  new CanJoinCity(
    'civ3-unit:unit/can-join-city/growth-limit',
    new Effect((unit: Unit, city: City): boolean => !tooLargeToJoin(city, game))
  ),
];

export default getRules;
