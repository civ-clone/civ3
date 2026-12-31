import DealRuns from '@civ-clone/core-deal/Rules/DealRuns';
import Game from '@civ-clone/core-game/Game';
/**
 * An embargo on somebody is no war, and is told of as it is signed. What it stops is in `resources/lib/lending`, and what
 *  they think of it in `lib/attitude`.
 */
export declare const getRules: (game: Game) => DealRuns[];
export default getRules;
