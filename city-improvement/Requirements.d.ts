import {
  Condition,
  Requirement,
} from '@civ-clone/core-requirement/Requirement';
import BuildingEntry from './BuildingEntry';
/** Where a building's city must be, which `Rules/City/build`'s own rules decide. */
export declare const sites: {
  coast: Condition;
  river: Condition;
  water: Condition;
};
/** What a small Wonder needs of its player, which `wonder/Rules/City/build` decides. */
export declare const holdings: {
  manyCities: Condition;
  victoriousArmy: Condition;
  armies: (count: number) => Condition;
};
/**
 * What the buildings in `table` need of the city that builds them, as the entries their build rules are made from
 *  (`city/lib/deriveBuildRules`): an advance, buildings, and resources.
 */
export declare const requirementsOf: (
  table: BuildingEntry[],
  area: string
) => Requirement[];
/** What the Civilopedia is told of the rules in `Rules/City/build`, which are written by hand. */
export declare const describedRequirementsOf: (
  table: BuildingEntry[],
  area: string
) => Requirement[];
export declare const buildRequirements: Requirement[];
export declare const describedRequirements: Requirement[];
export default buildRequirements;
