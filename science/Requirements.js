'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
exports.requiresAdvances = void 0;
const Requirement_1 = require('@civ-clone/core-requirement/Requirement');
const advanceTable_1 = require('./advanceTable');
const era_1 = require('./lib/era');
/**
 * What a player needs to leave `era`, less what those advances need themselves: having these is having every required
 *  one.
 */
const lastOf = (era) => {
  const required = (0, era_1.requiredToLeave)(era);
  return required.filter(
    (advance) =>
      !advanceTable_1.advanceTable.some(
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
exports.requiresAdvances = (0, Requirement_1.table)(
  'civ3-science:research/requirements',
  'requires',
  advanceTable_1.advanceTable
    .map(({ advance, era, needs }) => [
      advance,
      ...(needs.length === 0 && era > 0 ? lastOf(era - 1) : needs),
    ])
    .filter(({ length }) => length > 1)
);
exports.default = exports.requiresAdvances;
//# sourceMappingURL=Requirements.js.map
