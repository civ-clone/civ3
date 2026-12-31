"use strict";
// The ids of this area's rules that another package is expected to name, as a rule set that supersedes one does:
//  imported, a rename breaks the other package's build rather than leaving both rules running.
Object.defineProperty(exports, "__esModule", { value: true });
exports.MELTDOWN_RULE = exports.POLLUTION_RULE = void 0;
/** A city may pollute a tile around it each turn. */
exports.POLLUTION_RULE = 'civ3-city-improvement:city/process-yield/pollution';
/** A city in civil disorder may have its Nuclear Plant melt down. */
exports.MELTDOWN_RULE = 'civ3-city-improvement:city/process-yield/meltdown';
//# sourceMappingURL=RuleIds.js.map