/** The year the game ends in. */
export declare const END_YEAR = 2050;
/** The year the game ends in, at every level. */
export declare const endYear: () => number;
/** How many years before the end the leader is warned. */
export declare const RETIREMENT_WARNING_YEARS = 20;
/** What winning in `year` adds to a score at `level`: more the sooner it comes. */
export declare const victoryBonus: (year: number, level: number) => number;
/** A rating out of about 100 for a score, taking the level out of it again. */
export declare const rating: (score: number, level: number) => number;
