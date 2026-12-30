import ExpectedMovementCost from '@civ-clone/core-world-path/Rules/ExpectedMovementCost';
/** A step that costs more than a turn's moves takes the turn and no longer, for planning a route. */
export declare const getRules: () => ExpectedMovementCost[];
export default getRules;
