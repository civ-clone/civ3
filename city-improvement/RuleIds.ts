// The ids of this area's rules that another package is expected to name, as a rule set that supersedes one does:
//  imported, a rename breaks the other package's build rather than leaving both rules running.

/** A city may pollute a tile around it each turn. */
export const POLLUTION_RULE =
  'civ3-city-improvement:city/process-yield/pollution';

/** A city in civil disorder may have its Nuclear Plant melt down. */
export const MELTDOWN_RULE =
  'civ3-city-improvement:city/process-yield/meltdown';
