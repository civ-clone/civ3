import Advance from '@civ-clone/core-science/Advance';
import { Game } from '@civ-clone/core-game';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import { advanceTable } from '../advanceTable';

const costs = new Map<typeof Advance, number>(
  advanceTable.map(({ advance, cost }) => [advance, cost])
);

/**
 * `research`'s player learns `count` advances for nothing, there and then: what they are learning first, then the dearest
 *  they could begin, or one by chance of those that `among` allows.
 */
export const learnFree = (
  research: PlayerResearch,
  count: number = 1,
  {
    rng,
    among,
  }: Partial<Pick<Game, 'rng'>> & {
    among?: (advance: typeof Advance) => boolean;
  } = {}
): void => {
  for (let given = 0; given < count; given++) {
    const current = research.researching(),
      open = research.available().filter(among ?? (() => true)),
      advance =
        among === undefined
          ? current ??
            [...open].sort(
              (a, b) => (costs.get(b) ?? 0) - (costs.get(a) ?? 0)
            )[0]
          : open[Math.floor((rng?.() ?? 0) * open.length)];

    if (advance === undefined) {
      return;
    }

    research.addAdvance(advance);
  }
};

export default learnFree;
