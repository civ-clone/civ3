import City from '@civ-clone/core-city/City';
import Dependencies from '../../lib/Dependencies';
import Detonated from '@civ-clone/base-unit-action-nuclear-attack/Rules/Detonated';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
export declare const getRules: (
  dependencies: Dependencies,
  sparesUnits?: (city: City) => boolean,
  isStopped?: (unit: Unit, tile: Tile) => boolean
) => Detonated[];
export default getRules;
