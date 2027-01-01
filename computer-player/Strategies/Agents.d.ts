import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
/** How often one that has a use for an agent sends one: once in this many turns, all told. */
export declare const TURNS_BETWEEN = 10;
/** How likely each citizen has to be to listen for a city to be worth trying to win over: as many as have to. */
export declare const LIKELY = 75;
/** How much of what is otherwise kept back it may spend, though never what the next turn's upkeep takes. */
export declare const DIPS_INTO = 0.5;
/**
 * What a computer player does with some of the gold it keeps back, while its cities are guarded if it is at war: opens an embassy with
 *  everybody it can, one a turn. One that is rich enough now and then sends an agent instead, which few are: a theft costs
 *  hundreds. It goes against somebody it is at war with, or whom it doesn't like, isn't weaker than and has no agreement
 *  with, as one who is caught may bring a war. City states neither send any nor are sent any. Ours, as how the original's
 *  decide isn't known.
 */
export declare class Agents extends Strategy {
    private _game;
    constructor(game: Game);
    handles(action: PlayerAction): boolean;
    attempt(action: PlayerAction): boolean;
    private rivals;
    /** The cheapest embassy there is to open. */
    private embassy;
    /** The first thing there is to do, of what is worth most, against whoever it likes least. */
    private mission;
    private isBuildingWonder;
    private price;
}
export default Agents;
