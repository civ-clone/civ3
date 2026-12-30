import ValidateMove from '@civ-clone/core-unit/Rules/ValidateMove';
/** What part of a step's cost a unit must have left to be sure of it: none, as any moves at all are enough. */
export declare const shortfallFactor = 0;
export declare const getRules: () => ValidateMove[];
export default getRules;
