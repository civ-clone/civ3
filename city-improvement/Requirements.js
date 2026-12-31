"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.describedRequirements = exports.buildRequirements = exports.describedRequirementsOf = exports.requirementsOf = exports.sites = void 0;
const Requirement_1 = require("@civ-clone/core-requirement/Requirement");
const buildingTable_1 = require("./buildingTable");
/** Where a building's city must be, which `Rules/City/build`'s own rules decide. */
exports.sites = {
    coast: new Requirement_1.Condition('civ3-city-improvement:coastal-city'),
    river: new Requirement_1.Condition('civ3-city-improvement:river-city'),
    water: new Requirement_1.Condition('civ3-city-improvement:waterside-city'),
};
/**
 * What the buildings in `table` need of the city that builds them, as the entries their build rules are made from
 *  (`city/lib/deriveBuildRules`): an advance, buildings, and resources.
 */
const requirementsOf = (table, area) => table.flatMap(({ building, advance, needs = [], resources, resourcesInRadius }) => {
    const requires = (kind, targets, range) => new Requirement_1.Requirement({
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
                requires('resources', resources, resourcesInRadius ? 'tile' : 'city'),
            ]),
    ];
});
exports.requirementsOf = requirementsOf;
/** What the Civilopedia is told of the rules in `Rules/City/build`, which are written by hand. */
const describedRequirementsOf = (table, area) => table.flatMap(({ building, site, needs = [], obsoleteWith }) => [
    ...(site === undefined
        ? []
        : [
            new Requirement_1.Requirement({
                id: `${area}:city/build/site/${building.name}`,
                subject: building,
                relation: 'requires',
                targets: [exports.sites[site]],
                range: 'city',
            }),
        ]),
    ...needs
        .filter(([, count]) => count > 1)
        .map(([Needed]) => new Requirement_1.Requirement({
        id: `${area}:city/build/several/${building.name}`,
        subject: building,
        relation: 'requires',
        targets: [Needed],
        range: 'player',
    })),
    ...(obsoleteWith === undefined
        ? []
        : [
            new Requirement_1.Requirement({
                id: `${area}:obsolete/${building.name}`,
                subject: building,
                relation: 'obsoletedBy',
                targets: [obsoleteWith],
                range: 'player',
            }),
        ]),
]);
exports.describedRequirementsOf = describedRequirementsOf;
exports.buildRequirements = (0, exports.requirementsOf)(buildingTable_1.buildingTable, 'civ3-city-improvement');
exports.describedRequirements = (0, exports.describedRequirementsOf)(buildingTable_1.buildingTable, 'civ3-city-improvement');
exports.default = exports.buildRequirements;
//# sourceMappingURL=Requirements.js.map