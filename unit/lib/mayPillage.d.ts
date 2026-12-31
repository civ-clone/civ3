import Unit from '@civ-clone/core-unit/Unit';
/** Whether `unit` is of a kind that explores, and neither fights nor works. */
export declare const isScout: (unit: Unit) => boolean;
/** Whether `unit` is of a kind that pillages: what attacks on land, but for guns against aircraft, and whoever explores. */
export declare const mayPillage: (unit: Unit) => boolean;
export default mayPillage;
