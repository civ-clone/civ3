import Game from '@civ-clone/core-game/Game';
import TermAvailable from '@civ-clone/core-deal/Rules/TermAvailable';
/** Communications with somebody can be part of a deal once either civilization has Printing Press. */
export declare const getRules: (game: Game) => TermAvailable[];
export default getRules;
