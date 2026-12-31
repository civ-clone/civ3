import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
/** What a computer player does with what bombards: fires on the best target it sees in reach, and else, with an aircraft,
 *  bases it where the war is, or keeps it ready to meet the enemy's. */
export declare class Bombardment extends Strategy {
    private _game;
    constructor(game: Game);
    handles(action: PlayerAction): boolean;
    attempt(action: PlayerAction): boolean;
    /** The base from which `unit` would reach a city of an enemy's, if it reaches none from where it is. */
    private nearerBase;
    private order;
}
export default Bombardment;
