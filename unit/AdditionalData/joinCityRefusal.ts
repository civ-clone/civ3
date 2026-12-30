import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import FoundsCities from '@civ-clone/base-unit-trait-founds-cities/FoundsCities';
import { Game } from '@civ-clone/core-game';
import { JoinCityGame } from '../Rules/Unit/canJoinCity';
import Unit from '@civ-clone/core-unit/Unit';
import growthLimit from '../../city-improvement/lib/growthLimit';

export type JoinCityRefusal = { reason: 'too-large'; size: number };

/** Why a unit in one of its player's cities isn't offered to join it, or `null` when there is nothing to explain. */
export const getAdditionalData = (
  game: JoinCityGame & Pick<Game, 'cities'>
): AdditionalData[] => [
  new AdditionalData(
    Unit,
    'joinCityRefusal',
    (unit: Unit): JoinCityRefusal | null => {
      const city = game.cities.getByTile(unit.tile());

      if (
        !unit.hasTrait(FoundsCities) ||
        city === null ||
        city.player() !== unit.player()
      ) {
        return null;
      }

      const limit = growthLimit(game.cityGrowth.getByCity(city), game);

      return limit === null ? null : { reason: 'too-large', size: limit.size };
    }
  ),
];

export default getAdditionalData;
