import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** How one civilization's culture stands to another's, best first. */
export interface CultureStanding {
    name: string;
    /** The least of our culture for each of theirs. */
    ratio: number;
    /** The chance, in percent, that each citizen of theirs resists when we take a city of theirs, and goes on resisting. */
    resistance: [first: number, continued: number];
    /** What it adds to the chance, in percent, that our propaganda wins over each of theirs. */
    propaganda: number;
}
export declare const standings: CultureStanding[];
/** How a civilization with `ours` stands to one with `theirs`. One with no culture has the lowest standing. */
export declare const standingOf: (ours: number, theirs: number) => CultureStanding;
/** All the culture of `player`'s cities. */
export declare const empireCulture: (player: Player, game: Pick<Game, "cities" | "extension">) => number;
export default standingOf;
