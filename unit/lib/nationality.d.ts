import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether nobody can tell whose `unit` is. */
export declare const hidesNationality: (unit: Unit) => boolean;
/**
 * Whether `unit` can attack who is on `tile` without a war, as nobody could say who began it: it is one that hides whose
 *  it is, or each of those there that its player can see does. An attack on a city is never overlooked.
 */
export declare const attacksUnnoticed: (
  unit: Unit,
  tile: Tile,
  { cities, rules, units }: Pick<Game, 'cities' | 'rules' | 'units'>
) => boolean;
