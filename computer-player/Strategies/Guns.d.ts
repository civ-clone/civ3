import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
/** How near an enemy's city one of ours is, in tiles, to keep guns in, and how many. */
export declare const NEAR_THE_FRONT = 10;
export declare const GUNS_A_CITY = 2;
/** Whether `unit` is a gun, which can't fight for itself. */
export declare const isGun: (unit: Unit) => boolean;
/**
 * Where a computer player keeps its guns: with somebody to guard them, in the cities nearest the enemy's, from where they fire
 *  on whoever comes near (`Bombardment`, asked first) and on whoever attacks. The original's mostly do too, and don't bring
 *  them along to take a city.
 */
export declare class Guns extends Strategy {
    private _game;
    constructor(game: Game);
    handles(action: PlayerAction): boolean;
    attempt(action: PlayerAction): boolean;
    /** The cities `gun` would be of more use in than where it is, the best first. */
    private postsFor;
}
export default Guns;
