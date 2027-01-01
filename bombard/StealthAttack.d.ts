import { Attack } from '@civ-clone/library-unit/Actions';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Attacks the one of a stack that is picked, rather than whoever would defend it best. */
export declare class StealthAttack extends Attack {
    static readonly transient: string[];
    private _game;
    constructor(from: Tile, to: Tile, unit: Unit, game: Game);
    forUnit(unit: Unit): StealthAttack;
    targets(): Unit[];
    /** `choice` is the name of the type of unit to attack. */
    perform(choice?: unknown): void;
}
export default StealthAttack;
