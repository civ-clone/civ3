import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/**
 * A computer player whose city has an enemy at its gates, and too few to hold it, drafts somebody, or spends people to
 *  finish the unit it is building.
 */
export declare const getRules: (game: Game) => TurnStart[];
export default getRules;
