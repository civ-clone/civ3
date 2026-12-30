// How keen a computer player is on each advance, from what it brings: `base`, and `learning` more for a scholarly
//  leader and as much less for a warlike one. This is ours, as nobody has published the original's.
import Advance from '@civ-clone/core-science/Advance';
import { FutureTechnology } from '../science/Advances';
import { advanceTable } from '../science/advanceTable';
import { buildingTable } from '../city-improvement/buildingTable';
import { governmentTable } from '../government/governmentTable';
import { unitTable } from '../unit/unitTable';

/** How many of `entries` need `advance`. */
const brings = (
  entries: { advance?: typeof Advance }[],
  advance: typeof Advance
): number => entries.filter((entry) => entry.advance === advance).length;

export const advanceGrades: [
  advance: typeof Advance,
  base: number,
  learning: number
][] = advanceTable.map(({ advance, optional }) => {
  if (advance === FutureTechnology) {
    return [advance, 0, 0];
  }

  const units = brings(
      unitTable.filter(({ civilization }) => civilization === undefined),
      advance
    ),
    buildings = brings(buildingTable, advance);

  return [
    advance,
    // An advance nobody needs to leave its era waits.
    (optional ? 2 : 4) +
      Math.min(units, 2) +
      Math.min(buildings, 2) +
      2 * Math.min(brings(governmentTable, advance), 1),
    Math.sign(buildings - units),
  ];
});

export default advanceGrades;
