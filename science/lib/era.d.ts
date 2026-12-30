import Advance from '@civ-clone/core-science/Advance';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
/** The four eras, in order: what the renderer calls each. */
export declare const eras: readonly [
  'ancient',
  'medieval',
  'industrial',
  'modern'
];
/** The advances a player needs to leave `era`: every one that isn't optional. */
export declare const requiredToLeave: (era: number) => (typeof Advance)[];
/**
 * The era `playerResearch`'s player is in, by its index in `eras`: the first they haven't every required advance of, or
 *  the latest they know an advance of, should they have been given one from further on.
 */
export declare const eraIndex: (playerResearch: PlayerResearch) => number;
