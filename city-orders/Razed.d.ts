import Player from '@civ-clone/core-player/Player';
/** Why a city is no more: whoever took it had no use for it. */
export declare class Razed {
    private _by;
    private _loser;
    constructor(by: Player, loser: Player);
    by(): Player;
    /** Whose city it was. */
    loser(): Player;
}
export default Razed;
