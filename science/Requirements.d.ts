import { Requirement } from '@civ-clone/core-requirement/Requirement';
/**
 * The advances each advance needs before a player can research it: one rule each, made by
 *  `Rules/Research/requirements`. The first advances of an era need everything required of the era before, which is what
 *  opens it; the rest of the era follows from those.
 */
export declare const requiresAdvances: Requirement[];
export default requiresAdvances;
