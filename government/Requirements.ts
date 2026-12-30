import {
  GovernmentEntry,
  governmentTable,
} from './governmentTable';
import { Anarchy } from './Governments';
import { Requirement, table } from '@civ-clone/core-requirement/Requirement';

// What Civilization III's governments need before a player may choose them, as the entries
//  `Rules/Governments/availability` makes its rules from (civ-clone/web-renderer#37). `registerRules` adds them to the
//  game's `requirements`.

/**
 * The advance a player needs before it may choose each government: one rule each. Despotism needs none, so it is
 * always available. A government is available by any rule that allows it, so each entry is one way to it.
 */
export const availability: Requirement[] = table(
  'civ3-government:governments/availability',
  'requires',
  governmentTable
    .filter(({ government }: GovernmentEntry) => government !== Anarchy)
    .map(({ government, advance }: GovernmentEntry) =>
      advance === undefined ? [government] : [government, advance]
    )
);

export default availability;
