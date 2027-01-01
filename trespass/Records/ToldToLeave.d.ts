import Player from '@civ-clone/core-player/Player';
import RelationRecord from '@civ-clone/core-diplomacy/Records/RelationRecord';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Turn from '@civ-clone/core-turn-based-game/Turn';
/**
 * `holder` has told `trespasser` to get their units off its land: asked at first, and then, if it's `isOrder`, to leave or
 *  fight. An order to a person waits for their turn to be answered.
 */
export declare class ToldToLeave extends RelationRecord {
    private _holder;
    private _isOrder;
    private _trespasser;
    constructor(holder: Player, trespasser: Player, isOrder: boolean, ...args: (RuleRegistry | Turn)[]);
    holder(): Player;
    /** Whether it's an order they have yet to answer. */
    isOrder(): boolean;
    setOrder(isOrder: boolean): void;
    trespasser(): Player;
    value(): number;
}
export default ToldToLeave;
