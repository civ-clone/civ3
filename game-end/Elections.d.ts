import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/** When the United Nations may next vote, and when they do. There is one at most, from when somebody has them. */
export declare class Elections extends DataObject {
    private _due;
    private _founder;
    private _held;
    constructor(founder: Player, due: number);
    /** The turn from which the founder is asked whether to hold the next. */
    due(): number;
    /** Whoever built the United Nations: it's theirs to ask for a vote, and they stand in each. */
    founder(): Player;
    /** The turn of the last election called, which may be yet to come. */
    held(): number | null;
    call(turn: number, due: number): void;
    putOff(due: number): void;
    passTo(founder: Player): void;
}
/** Saved with the game. */
export declare const elections: import("@civ-clone/core-game/Extension").Extension<EntityRegistry<Elections>>;
export default Elections;
