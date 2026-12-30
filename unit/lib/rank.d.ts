import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
/** A unit's rank, from 0: conscript, regular, veteran, elite. */
export type Rank = 0 | 1 | 2 | 3;
export declare const CONSCRIPT = 0;
export declare const REGULAR = 1;
export declare const VETERAN = 2;
export declare const ELITE = 3;
/** The hit points of each rank, before a unit type's own extra ones. */
export declare const rankHitPoints: number[];
/** How often a win raises each rank to the next, before anything changes it: an elite is as high as they go. */
export declare const promotionChances: number[];
export declare const rankOf: (
  unit: Unit,
  { unitImprovements }: Pick<Game, 'unitImprovements'>
) => Rank;
export default rankOf;
