import PlayerResearch from '@civ-clone/core-science/PlayerResearch';

/** The four eras, in order. */
export const eras = ['ancient', 'medieval', 'industrial', 'modern'] as const;

export type EraName = (typeof eras)[number];

/** How many advances a player knows as each era after the first begins. */
const begins = [20, 43, 64];

/** The era `playerResearch`'s player is in, by its index in `eras`. */
export const eraIndex = (playerResearch: PlayerResearch): number =>
  begins.filter((count) => playerResearch.complete().length >= count).length;
