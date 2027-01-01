import Advance from '@civ-clone/core-science/Advance';
import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/** How many turns `player` has been learning what they are learning now. */
export declare class ResearchTime extends DataObject {
    private _player;
    /** By its class's name, which a save keeps. */
    private _subject;
    private _turns;
    constructor(player: Player);
    /** Counts a turn. */
    pass(): void;
    player(): Player;
    /** Begins on `subject`, at no turns: whether it's a different one from before. */
    start(subject: typeof Advance): boolean;
    /** Ends it, so the same subject taken up again (a repeatable one) starts from nothing. */
    stop(): void;
    subject(): string | null;
    turns(): number;
}
export declare class ResearchTimeRegistry extends EntityRegistry<ResearchTime> {
    private _byPlayer;
    constructor();
    /** `player`'s, made the first time it is asked for. */
    getByPlayer(player: Player): ResearchTime;
}
/** How long each player has been learning what they are learning, saved with the game. */
export declare const researchTime: import("@civ-clone/core-game/Extension").Extension<ResearchTimeRegistry>;
export default ResearchTime;
