import { Game } from '@civ-clone/core-game';
import { Target } from './targets';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** How often one is left, where it can be. The rules say only that it may be. */
export declare const CRATER_CHANCE = 0.5;
/**
 * Leaves a crater where `unit`'s shots have just done for the last unit or improvement on `tile`, as the heavier guns
 *  may: never in a city or at sea, nor where the land is spoilt already.
 */
export declare const leaveCrater: (
  unit: Unit,
  tile: Tile,
  struck: Target[],
  game: Pick<Game, 'cities' | 'rng' | 'rules' | 'tileImprovements' | 'units'>
) => void;
export default leaveCrater;
