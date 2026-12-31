import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/** Whom a person votes for in the United Nations, on one turn's election. */
export declare class Vote extends DataObject {
    private _candidate;
    private _turn;
    private _voter;
    constructor(voter: Player, candidate: Player, turn: number);
    candidate(): Player;
    turn(): number;
    voter(): Player;
}
/** The votes of the people who have been asked for one. */
export declare const votes: import("@civ-clone/core-game/Extension").Extension<EntityRegistry<Vote>>;
export default Vote;
