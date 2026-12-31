import Advance from '@civ-clone/core-science/Advance';
/** An advance as the rules list it. */
export interface AdvanceEntry {
    advance: typeof Advance;
    /** What it costs, before the size of the world and who knows it already. */
    cost: number;
    /** The era it belongs to, by its index in `lib/era`'s `eras`. */
    era: number;
    /** The advances it needs, besides those its era does. */
    needs: (typeof Advance)[];
    /** Whether a player can go on to the next era without it. */
    optional: boolean;
}
/** Every advance but the repeatable one, in the order the game lists them. */
export declare const advanceTable: AdvanceEntry[];
export default advanceTable;
