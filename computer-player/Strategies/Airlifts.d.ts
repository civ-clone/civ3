import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
/** How much nearer the enemy, in tiles, somewhere has to be to be worth flying to. */
export declare const WORTH_FLYING = 12;
/**
 * How a computer player at war gets those who attack to it: by air, from an Airport far from the enemy's cities to one nearer.
 *  Those better at holding a city are left to do that.
 */
export declare class Airlifts extends Strategy {
    private _game;
    constructor(game: Game);
    handles(action: PlayerAction): boolean;
    attempt(action: PlayerAction): boolean;
    /** Whether `city` has an Airport nobody has flown from or to this turn: an order looks at every way there, and is slow. */
    private isReady;
}
export default Airlifts;
