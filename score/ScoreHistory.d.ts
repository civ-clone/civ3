import DataObject from '@civ-clone/core-data-object/DataObject';
import EntityRegistry from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/** What each part of `player`'s score has come to over the turns they have played, added together. */
export declare class ScoreHistory extends DataObject {
    private _player;
    private _totals;
    private _turns;
    constructor(player: Player);
    /** The average of `term` over the turns so far, or `null` before there are any. */
    average(term: string): number | null;
    player(): Player;
    /** Adds a turn. */
    record(terms: {
        [term: string]: number;
    }): void;
    totals(): {
        [term: string]: number;
    };
    turns(): number;
}
export declare class ScoreHistoryRegistry extends EntityRegistry<ScoreHistory> {
    private _byPlayer;
    constructor();
    getByPlayer(player: Player): ScoreHistory | null;
    /** `player`'s, made the first time it is asked for: only to add to, as one made is saved. */
    forPlayer(player: Player): ScoreHistory;
}
/** Every civilization's scores so far, saved with the game. */
export declare const scoreHistories: import("@civ-clone/core-game/Extension").Extension<ScoreHistoryRegistry>;
export default ScoreHistory;
