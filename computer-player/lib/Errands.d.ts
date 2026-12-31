import { Game } from '@civ-clone/core-game';
import LandMass from '@civ-clone/core-world/LandMass';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** How long one is tried for, how long until one given up is tried again, and how often anything to go for is looked for. */
export declare const TRIED_FOR = 80;
export declare const GIVEN_UP_FOR = 40;
export declare const LOOKED_FOR_EVERY = 5;
/** How many are tried, best first, for one that can be reached: a way that isn't there takes longest to look for. */
export declare const TRIED_AT_ONCE = 3;
/** How many cities each of the workers a player keeps has to see to, at the most, while others are away. */
export declare const CITIES_PER_WORKER = 4;
export declare const keptFor: (player: Player, { cities }: Pick<Game, "cities">) => number;
/** What a player's workers are about: who goes, where, and since when. */
export interface Errand {
    site: Tile;
    since: number;
    workers: Unit;
}
/** The errands one of `player`'s workers can be away on, of whatever kind. */
type Kind = 'barricade' | 'colony' | 'radar-tower';
/**
 * What a computer player sends one of its workers away to do, one at a time of each kind, and which may use them up: so it
 *  never sends those it can't spare, nor any that are away already.
 */
export declare abstract class Errands<E extends Errand = Errand> extends Strategy {
    protected _game: Game;
    private _givenUp;
    private _unreached;
    private _looked;
    constructor(game: Game);
    protected abstract kind(): Kind;
    /** How many workers `player` keeps, that aren't away. */
    protected abstract kept(player: Player): number;
    /** Whether `player` still has a use for `site`, and could go there. */
    protected abstract isWorthwhile(player: Player, site: Tile): boolean;
    /** Where on `land` one could go, best first, but for any given up lately (`isGivenUp`). */
    protected abstract sitesFor(workers: Unit, land: LandMass): Tile[];
    /** Does the next thing towards it, and says whether there was one to do. */
    protected abstract follow(errand: E): boolean;
    handles(action: PlayerAction): boolean;
    attempt(action: PlayerAction): boolean;
    protected isGivenUp(player: Player, site: Tile): boolean;
    /** The one `player`'s workers are on already, if it can still be done. */
    private errandOf;
    private forget;
    private giveUp;
    /** Finds somewhere for `workers` to go, where there's anywhere, and has them start. */
    private setOut;
    /** The few of `sites` to try now: the best that nobody failed to get to at a look before, or of them all once they have. */
    private nextOf;
}
export default Errands;
