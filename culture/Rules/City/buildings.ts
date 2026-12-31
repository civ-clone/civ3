import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Created from '@civ-clone/core-city-improvement/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { buildingEntry } from '../../../city-improvement/lib/buildings';
import { cityHeritages } from '../../CityHeritage';

/** The year a building was built is kept for one that makes culture. */
export const getRules = (game: Pick<Game, 'extension' | 'year'>): Created[] => [
  new Created(
    'civ3-culture:city-improvement/created/built-in',
    new Criterion(
      (building: CityImprovement): boolean =>
        buildingEntry(building.constructor as typeof CityImprovement)
          ?.culture !== undefined
    ),
    new Effect((building: CityImprovement): void =>
      game
        .extension(cityHeritages)
        .forCity(building.city())
        .record(building.constructor.name, game.year.value())
    )
  ),
];

export default getRules;
