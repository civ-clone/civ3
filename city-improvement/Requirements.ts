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

/** What a small Wonder needs of its player, which `wonder/Rules/City/build` decides. */
export const holdings = {
  manyCities: new Condition('civ3-wonder:many-cities'),
  victoriousArmy: new Condition('civ3-wonder:victorious-army'),
  armies: (count: number): Condition =>
    new Condition(`civ3-wonder:armies-${count}`),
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
  table.flatMap(
    ({
      armiesNeeded,
      building,
      government,
      needs = [],
      needsManyCities,
      needsVictoriousArmy,
      obsoleteWith,
      site,
    }) => {
      const described = (
        rule: string,
        target: Target | undefined,
        range: Requirement['range'],
        relation: Requirement['relation'] = 'requires'
      ): Requirement[] =>
        target === undefined
          ? []
          : [
              new Requirement({
                id: `${area}:${rule}/${building.name}`,
                subject: building,
                relation,
                targets: [target],
                range,
              }),
            ];

      return [
        ...described('city/build/site', site && sites[site], 'city'),
        ...described('city/build/government', government, 'player'),
        ...needs
          .filter(([, count]) => count > 1)
          .flatMap(([Needed]) =>
            described('city/build/several', Needed, 'player')
          ),
        ...described(
          'city/build/armies',
          armiesNeeded === undefined
            ? undefined
            : holdings.armies(armiesNeeded),
          'player'
        ),
        ...described(
          'city/build/many-cities',
          needsManyCities ? holdings.manyCities : undefined,
          'player'
        ),
        ...described(
          'city/build/victorious-army',
          needsVictoriousArmy ? holdings.victoriousArmy : undefined,
          'player'
        ),
        ...described('obsolete', obsoleteWith, 'player', 'obsoletedBy'),
      ];
    }
  );

export const buildRequirements = requirementsOf(
  buildingTable,
  'civ3-city-improvement'
);

export const describedRequirements = describedRequirementsOf(
  buildingTable,
  'civ3-city-improvement'
);

export default buildRequirements;
