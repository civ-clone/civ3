import { Railroad, Road } from '../../../world/TileImprovements';
import CanEnter from '@civ-clone/core-unit/Rules/CanEnter';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { terrainEntry } from '../../../world/terrainTable';
import hasAbility from '../../lib/abilities';

/** What goes on wheels keeps off mountains, jungle, marsh and volcanoes, but for by road. */
export const getRules = (
  game: Pick<Game, 'cities' | 'extension' | 'tileImprovements'>
): CanEnter[] => [
  new CanEnter(
    'civ3-unit:unit/can-enter/wheels',
    new Criterion((unit: Unit): boolean => hasAbility(unit, 'wheeled', game)),
    new Effect(
      (unit: Unit, to: Tile): boolean =>
        !terrainEntry(to.terrain())?.noWheels ||
        game.cities.getByTile(to) !== null ||
        game.tileImprovements
          .getByTile(to)
          .some(
            (improvement) =>
              improvement instanceof Road || improvement instanceof Railroad
          )
    )
  ),
];

export default getRules;
