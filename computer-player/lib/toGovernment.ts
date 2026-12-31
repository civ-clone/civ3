import Advance from '@civ-clone/core-science/Advance';
import { Despotism } from '../../government/Governments';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import { advanceTable } from '../../science/advanceTable';
import { governmentTable } from '../../government/governmentTable';

// What each needs, with all its era waits for: the advances of the eras before it that aren't optional.
const needs = new Map(
  advanceTable.map((entry) => [
    entry.advance,
    [
      ...entry.needs,
      ...advanceTable
        .filter(({ era, optional }) => era < entry.era && !optional)
        .map(({ advance }) => advance),
    ],
  ])
);

/** What leads to `advance`, and itself, that `known` hasn't got. */
const missing = (
  advance: typeof Advance,
  known: (advance: typeof Advance) => boolean,
  found: Set<typeof Advance> = new Set()
): Set<typeof Advance> => {
  if (!known(advance) && !found.has(advance)) {
    found.add(advance);
    needs.get(advance)?.forEach((needed) => missing(needed, known, found));
  }

  return found;
};

/** What `research` lacks for the nearest government to come after Despotism: nothing, once it knows one. */
export const toGovernment = (research: PlayerResearch): Set<typeof Advance> => {
  const known = (advance: typeof Advance): boolean =>
    research.completed(advance);

  return governmentTable
    .filter(
      ({ advance, government }) =>
        government !== Despotism && advance !== undefined
    )
    .map(({ advance }) => missing(advance!, known))
    .reduce((nearest, other) => (other.size < nearest.size ? other : nearest));
};

export default toGovernment;
