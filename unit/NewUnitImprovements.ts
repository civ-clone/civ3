import UnitImprovement from '@civ-clone/core-unit-improvement/UnitImprovement';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';

/** Carried by an army that has won a battle, which some small Wonders need. */
export class Victorious extends UnitImprovement {}

/** The rank of a unit drafted, or found in a village: below the regular one it would otherwise have. */
export class Conscript extends UnitImprovement {}

/** The rank above a veteran's, which only fighting earns. */
export class Elite extends Promotion {}
