import Year from '@civ-clone/core-game-year/Rules/Year';
/** The year of the first turn: 4000 BC. */
export declare const START_YEAR = -4000;
/** How many turns take how many years each, one after another. */
export declare const calendar: [turns: number, years: number][];
/** The year of `turn`, the first being 1. */
export declare const yearOf: (turn: number) => number;
export declare const getRules: () => Year[];
export default getRules;
