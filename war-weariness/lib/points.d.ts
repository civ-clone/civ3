/** What each thing that happens in a war adds to how weary of it a civilization is. */
export declare const POINTS: {
    /** The other declared it. */
    attacked: number;
    /** A turn of one's own starts with units on the other's land. */
    abroad: number;
    /** An attack of one's own failed. */
    attackFailed: number;
    /** A unit was attacked, whoever won. */
    defended: number;
    /** A unit was lost without a fight, or shot down to its last hit point, or a tile improvement was destroyed. */
    helpless: number;
    /** A city was taken: a town of one citizen, or a larger one. */
    townLost: number;
    cityLost: number;
};
/** How weary `points` make a civilization, from 0 to 4. */
export declare const levelOf: (points: number) => number;
/** The percent of each city's citizens a war makes unhappy, by its level, where the government minds a little or a lot. */
declare const unhappyPercent: {
    none: number[];
    low: number[];
    high: number[];
};
/** The percent a war the other side began makes happy, while there are fewer than no points against it. */
export declare const RALLIED_PERCENT = 25;
/** The level at which a government whose people mind a lot falls. */
export declare const FALLS_AT = 3;
/** The percent of a city's citizens `points` against one rival make unhappy: less than 0 for those they rally. */
export declare const percentFrom: (points: number, weariness: keyof typeof unhappyPercent) => number;
/** What is left of `points` after a turn: they wear off while neither side is on the other's land, faster at peace. */
export declare const afterTurn: (points: number, apart: boolean, atPeace: boolean) => number;
export {};
