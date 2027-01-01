/** What an advance costs, by the size of the world and how many of those met know it. */
export declare const COST_RULE = 'civ3-science:research/cost';
/** A city's research goes to its player's, no more in a turn than would take four to finish. */
export declare const ADD_RESEARCH_RULE =
  'civ3-science:city/process-yield/add-research';
/** A new player is given up to three advances at random. Not registered here: a civilization starts with its own two. */
export declare const STARTING_ADVANCES_RULE =
  'civ3-science:player/added/starting-advances';
