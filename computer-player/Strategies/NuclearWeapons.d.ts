import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
/** The least people a city must have to be worth one. */
export declare const WORTH_A_MISSILE = 5;
/**
 * What a computer player does with a nuclear weapon: sends it at the biggest city in reach of an enemy that has such
 *  weapons too, or that has wronged it, where nothing of its own or of anybody it isn't at war with is caught in the blast.
 *  With no such city, it keeps it where it is: whatever else moves units would send it at the first enemy beside it.
 */
export declare class NuclearWeapons extends Strategy {
    private _game;
    constructor(game: Game);
    handles(action: PlayerAction): boolean;
    attempt(action: PlayerAction): boolean;
    private sizeOf;
    private wouldStrike;
}
export default NuclearWeapons;
