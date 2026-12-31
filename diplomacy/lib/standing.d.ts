import Dependencies from './Dependencies';
import Player from '@civ-clone/core-player/Player';
export type { Presence } from '@civ-clone/base-diplomacy/lib/standing';
export {
  atPeace,
  atWar,
  cityCount,
  gold,
  haveMet,
  landMassesOf,
  power,
  presence,
  presenceOn,
  rankedFirst,
} from '@civ-clone/base-diplomacy/lib/standing';
export declare const nukes: (
  dependencies: Dependencies,
  player: Player
) => number;
/**
 * How ready `player`'s leader is to fight, from 2, the readiest, to -2: what the rules say of its civilization, or for one
 *  they don't list, or whose leader has been given a place of its own, that leader's.
 */
export declare const leadership: (
  dependencies: Pick<Dependencies, 'traitRegistry'>,
  player: Player
) => number;
export declare const mood: (
  dependencies: Dependencies,
  player: Player
) => number;
export declare const republican: (
  dependencies: Dependencies,
  player: Player
) => boolean;
export declare const ranking: (
  dependencies: Dependencies,
  player: Player
) => number;
