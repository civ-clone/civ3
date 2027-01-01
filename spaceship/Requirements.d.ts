import {
  Condition,
  Requirement,
} from '@civ-clone/core-requirement/Requirement';
/** The advance and the resources each part needs, as the entries `city/lib/deriveBuildRules` makes rules from. */
export declare const buildRequirements: Requirement[];
export declare const missingPart: Condition;
/** What `Rules/City/build` says of every part, for the Civilopedia and for computer players. */
export declare const describedRequirements: Requirement[];
export default buildRequirements;
