import City from '@civ-clone/core-city/City';
import Dependencies from '../../lib/Dependencies';
import Detonated from '@civ-clone/base-unit-action-nuclear-attack/Rules/Detonated';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
export declare const getRules: (
  dependencies: Dependencies,
  sparesUnits?: (city: City) => boolean,
  isStopped?: (unit: Unit, tile: Tile) => boolean,
  struck?: (attacker: Player, victims: Player[], tiles: Tile[]) => void
) => Detonated[];
export default getRules;
