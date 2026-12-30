import { Requirement, table } from '@civ-clone/core-requirement/Requirement';
import Advance from '@civ-clone/core-science/Advance';
import { advanceTable } from './advanceTable';
import { requiredToLeave } from './lib/era';

/**
 * What a player needs to leave `era`, less what those advances need themselves: having these is having every required
 *  one.
 */
const lastOf = (era: number): (typeof Advance)[] => {
  const required = requiredToLeave(era);

  return required.filter(
    (advance) =>
      !advanceTable.some(
        (entry) =>
          required.includes(entry.advance) && entry.needs.includes(advance)
      )
  );
};

/**
 * The advances each advance needs before a player can research it: one rule each, made by
 *  `Rules/Research/requirements`. The first advances of an era need everything required of the era before, which is what
 *  opens it; the rest of the era follows from those.
 */
export const requiresAdvances: Requirement[] = table(
  'civ3-science:research/requirements',
  'requires',
  advanceTable
    .map(({ advance, era, needs }): [typeof Advance, ...(typeof Advance)[]] => [
      advance,
      ...(needs.length === 0 && era > 0 ? lastOf(era - 1) : needs),
    ])
    .filter(({ length }) => length > 1)
);

export default requiresAdvances;
