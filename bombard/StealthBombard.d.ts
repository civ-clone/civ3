import Bombard from './Bombard';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Bombs the one of a stack that is picked, and nobody else. */
export declare class StealthBombard extends Bombard {
    static readonly transient: string[];
    private _game;
    constructor(from: Tile, to: Tile, unit: Unit, game: Game);
    forUnit(unit: Unit): StealthBombard;
    targets(): Unit[];
    /** `choice` is the name of the type of unit to aim at. */
    perform(choice?: unknown): void;
}
export default StealthBombard;
