import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
/** How many turns a unit stays where it is before its player takes it to be stranded. */
export declare const STRANDED_FOR = 20;
/**
 * What a computer player lets go of: Settlers that go nowhere, but for those in a port with somewhere left to sail to;
 *  and what it pays for of its out-of-date units (Scouts too) left out in the open. A ship put them ashore where
 *  another's borders came to be, as a rule, and none will come back for them.
 */
export declare class Stranded extends Strategy {
    private _game;
    constructor(game: Game);
    handles(action: PlayerAction): boolean;
    attempt(action: PlayerAction): boolean;
    private mayBeStranded;
    /** Whether `unit` is in a port, where a ship may be on its way or being built, with a place to settle left somewhere. */
    private mayYetSail;
    /** Whether `unit` is out of date and outside a city, on a tile with nothing of its player's to hold. */
    private isLeftOut;
}
export default Stranded;
