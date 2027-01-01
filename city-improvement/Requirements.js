"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.describedRequirements = exports.buildRequirements = exports.describedRequirementsOf = exports.requirementsOf = exports.holdings = exports.sites = void 0;
const Requirement_1 = require("@civ-clone/core-requirement/Requirement");
const buildingTable_1 = require("./buildingTable");
/** Where a building's city must be, which `Rules/City/build`'s own rules decide. */
exports.sites = {
    coast: new Requirement_1.Condition('civ3-city-improvement:coastal-city'),
    river: new Requirement_1.Condition('civ3-city-improvement:river-city'),
    water: new Requirement_1.Condition('civ3-city-improvement:waterside-city'),
};
/** What a small Wonder needs of its player, which `wonder/Rules/City/build` decides. */
exports.holdings = {
    manyCities: new Requirement_1.Condition('civ3-wonder:many-cities'),
    victoriousArmy: new Requirement_1.Condition('civ3-wonder:victorious-army'),
    armies: (count) => new Requirement_1.Condition(`civ3-wonder:armies-${count}`),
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
const describedRequirementsOf = (table, area) => table.flatMap(({ armiesNeeded, building, government, needs = [], needsManyCities, needsVictoriousArmy, obsoleteWith, site, }) => {
    const described = (rule, target, range, relation = 'requires') => target === undefined
        ? []
        : [
            new Requirement_1.Requirement({
                id: `${area}:${rule}/${building.name}`,
                subject: building,
                relation,
                targets: [target],
                range,
            }),
        ];
    return [
        ...described('city/build/site', site && exports.sites[site], 'city'),
        ...described('city/build/government', government, 'player'),
        ...needs
            .filter(([, count]) => count > 1)
            .flatMap(([Needed]) => described('city/build/several', Needed, 'player')),
        ...described('city/build/armies', armiesNeeded === undefined
            ? undefined
            : exports.holdings.armies(armiesNeeded), 'player'),
        ...described('city/build/many-cities', needsManyCities ? exports.holdings.manyCities : undefined, 'player'),
        ...described('city/build/victorious-army', needsVictoriousArmy ? exports.holdings.victoriousArmy : undefined, 'player'),
        ...described('obsolete', obsoleteWith, 'player', 'obsoletedBy'),
    ];
});
exports.describedRequirementsOf = describedRequirementsOf;
exports.buildRequirements = (0, exports.requirementsOf)(buildingTable_1.buildingTable, 'civ3-city-improvement');
exports.describedRequirements = (0, exports.describedRequirementsOf)(buildingTable_1.buildingTable, 'civ3-city-improvement');
exports.default = exports.buildRequirements;
//# sourceMappingURL=Requirements.js.map