import { Railroad, Road } from '../../../world/TileImprovements';
import CanEnter from '@civ-clone/core-unit/Rules/CanEnter';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { terrainEntry } from '../../../world/terrainTable';
import { unitEntry } from '../../unitTable';

/** What goes on wheels keeps off mountains, jungle, marsh and volcanoes, but for by road. */
export const getRules = ({
  cities,
  tileImprovements,
}: Pick<Game, 'cities' | 'tileImprovements'>): CanEnter[] => [
  new CanEnter(
    'civ3-unit:unit/can-enter/wheels',
    new Criterion(
      (unit: Unit): boolean =>
        unitEntry(unit)?.abilities?.includes('wheeled') ?? false
    ),
    new Effect(
      (unit: Unit, to: Tile): boolean =>
        !terrainEntry(to.terrain())?.noWheels ||
        cities.getByTile(to) !== null ||
        tileImprovements
          .getByTile(to)
          .some(
            (improvement) =>
              improvement instanceof Road || improvement instanceof Railroad
          )
    )
  ),
];

export default getRules;
