import Advance from '@civ-clone/core-science/Advance';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import { advanceTable } from '../advanceTable';

/** The four eras, in order: what the renderer calls each. */
export const eras = ['ancient', 'medieval', 'industrial', 'modern'] as const;

const eraOfAdvance = new Map<typeof Advance, number>(
  advanceTable.map(({ advance, era }) => [advance, era])
);

/** The advances a player needs to leave `era`: every one that isn't optional. */
export const requiredToLeave = (era: number): (typeof Advance)[] =>
  advanceTable
    .filter((entry) => entry.era === era && !entry.optional)
    .map(({ advance }) => advance);

/**
 * The era `playerResearch`'s player is in, by its index in `eras`: the first they haven't every required advance of, or
 *  the latest they know an advance of, should they have been given one from further on.
 */
export const eraIndex = (playerResearch: PlayerResearch): number => {
  const known = playerResearch
      .complete()
      .map((advance) => advance.sourceClass<typeof Advance>()),
    unfinished = eras.findIndex((_, era) =>
      requiredToLeave(era).some((advance) => !known.includes(advance))
    );

  return Math.max(
    unfinished === -1 ? eras.length - 1 : unfinished,
    ...known.map((advance) => eraOfAdvance.get(advance) ?? 0)
  );
};
