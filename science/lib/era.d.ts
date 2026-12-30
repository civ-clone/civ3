import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
/** The four eras, in order. */
export declare const eras: readonly [
  'ancient',
  'medieval',
  'industrial',
  'modern'
];
export type EraName = (typeof eras)[number];
/** The era `playerResearch`'s player is in, by its index in `eras`. */
export declare const eraIndex: (playerResearch: PlayerResearch) => number;
