import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** How often each rank gets away, once it is down to its last hit point. */
export declare const RETREATS: number[];
export type RetreatGame = Pick<
  Game,
  'cities' | 'rules' | 'unitImprovements' | 'units'
>;
/** How likely `unit` is to get away from `other`: only a land unit that is fast, from one that is slow,
 *  and never an army. */
export declare const retreatChance: (
  unit: Unit,
  other: Unit,
  game: Pick<Game, 'unitImprovements'>
) => number;
/**
 * Where `unit`, attacked from `from`, would go: a tile next to its own that nobody else's units or city are on, as far from
 *  the attacker as there is. `null` where there is none, and for one in a city, which it never leaves.
 */
export declare const refuge: (
  unit: Unit,
  from: Tile,
  { cities, rules, units }: RetreatGame
) => Tile | null;
