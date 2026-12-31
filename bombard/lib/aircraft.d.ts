import Unit from '@civ-clone/core-unit/Unit';
/** How many times as far as it flies on a mission an aircraft flies to a new base. */
export declare const REBASES = 6;
/** Whether `unit` flies missions from a base. A Cruise Missile and a Tactical Nuke are driven to where they're fired from. */
export declare const isAircraft: (unit: Unit) => boolean;
/** How far, in tiles, `unit` bombards: 0 for one that can't, or only in defence. */
export declare const bombardRange: (unit: Unit) => number;
/** Whether what `unit` fires counts as from a ship. */
export declare const isShip: (unit: Unit) => boolean;
