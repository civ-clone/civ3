// The ids of this package's rules that another package is expected to name, as a rule
//  set that supersedes one does: imported, a rename breaks the other package's build rather than leaving both rules
//  running.

export const KEEP_BUILD_RULE = 'civ3-city:city/captured/keep-build';
