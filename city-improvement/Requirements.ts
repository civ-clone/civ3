import {
  Condition,
  Requirement,
  Target,
} from '@civ-clone/core-requirement/Requirement';
import BuildingEntry from './BuildingEntry';
import { buildingTable } from './buildingTable';

/** Where a building's city must be, which `Rules/City/build`'s own rules decide. */
export const sites = {
  coast: new Condition('civ3-city-improvement:coastal-city'),
  river: new Condition('civ3-city-improvement:river-city'),
  water: new Condition('civ3-city-improvement:waterside-city'),
};

/**
 * What the buildings in `table` need of the city that builds them, as the entries their build rules are made from
 *  (`city/lib/deriveBuildRules`): an advance, buildings, and resources.
 */
export const requirementsOf = (
  table: BuildingEntry[],
  area: string
): Requirement[] =>
  table.flatMap(
    ({ building, advance, needs = [], resources, resourcesInRadius }) => {
      const requires = (
        kind: string,
        targets: Target[],
        range: Requirement['range']
      ): Requirement =>
        new Requirement({
          id: `${area}:city/build/requires-${kind}/${building.name}`,
          subject: building,
          relation: 'requires',
          targets,
          range,
        });

      return [
        ...(advance === undefined
          ? []
          : [requires('advance', [advance], 'player')]),
        ...needs
          .filter(([, count]) => count === 1)
          .map(([Needed]) => requires('building', [Needed], 'city')),
        ...(resources === undefined
          ? []
          : [
              requires(
                'resources',
                resources,
                resourcesInRadius ? 'tile' : 'city'
              ),
            ]),
      ];
    }
  );

/** What the Civilopedia is told of the rules in `Rules/City/build`, which are written by hand. */
export const describedRequirementsOf = (
  table: BuildingEntry[],
  area: string
): Requirement[] =>
  table.flatMap(({ building, site, needs = [], obsoleteWith }) => [
    ...(site === undefined
      ? []
      : [
          new Requirement({
            id: `${area}:city/build/site/${building.name}`,
            subject: building,
            relation: 'requires',
            targets: [sites[site]],
            range: 'city',
          }),
        ]),
    ...needs
      .filter(([, count]) => count > 1)
      .map(
        ([Needed]) =>
          new Requirement({
            id: `${area}:city/build/several/${building.name}`,
            subject: building,
            relation: 'requires',
            targets: [Needed],
            range: 'player',
          })
      ),
    ...(obsoleteWith === undefined
      ? []
      : [
          new Requirement({
            id: `${area}:obsolete/${building.name}`,
            subject: building,
            relation: 'obsoletedBy',
            targets: [obsoleteWith],
            range: 'player',
          }),
        ]),
  ]);

export const buildRequirements = requirementsOf(
  buildingTable,
  'civ3-city-improvement'
);

export const describedRequirements = describedRequirementsOf(
  buildingTable,
  'civ3-city-improvement'
);

export default buildRequirements;
