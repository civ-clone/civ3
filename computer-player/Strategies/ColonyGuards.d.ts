import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
/** How far from its colony a guard is found, in tiles, and how long it's given to get there. */
export declare const FROM_WITHIN = 12;
export declare const ON_THE_WAY_FOR = 30;
/**
 * How a computer player keeps its colonies, which anybody at war with it who gets to one destroys: it sends each a guard from
 *  a city that can spare one, one at a time, and has them stay.
 */
export declare class ColonyGuards extends Strategy {
    private _colonies;
    private _game;
    private _unreached;
    constructor(game: Game);
    handles(action: PlayerAction): boolean;
    attempt(action: PlayerAction): boolean;
    /** Looked for once a turn, as there can be thousands of improvements to look through. */
    private coloniesOf;
    private canBeSpared;
    private isGivenUp;
    private giveUp;
    private forget;
    /** Whoever is on their way, while there's still a colony for them to go to. */
    private postingOf;
}
export default ColonyGuards;
