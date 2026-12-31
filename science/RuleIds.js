'use strict';
// The ids of these rules that another package is expected to name: a set that supersedes one, or a host that switches or
//  describes it. Imported, a rename breaks the other package's build.
Object.defineProperty(exports, '__esModule', { value: true });
exports.STARTING_ADVANCES_RULE =
  exports.ADD_RESEARCH_RULE =
  exports.COST_RULE =
    void 0;
/** What an advance costs, by the size of the world and how many of those met know it. */
exports.COST_RULE = 'civ3-science:research/cost';
/** A city's research goes to its player's, no more in a turn than would take four to finish. */
exports.ADD_RESEARCH_RULE = 'civ3-science:city/process-yield/add-research';
/** A new player is given up to three advances at random. Not registered here: a civilization starts with its own two. */
exports.STARTING_ADVANCES_RULE = 'civ3-science:player/added/starting-advances';
//# sourceMappingURL=RuleIds.js.map
