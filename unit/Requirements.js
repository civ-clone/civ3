"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.describedRequirements = exports.irrigationNeedsWater = exports.waterNearby = exports.buildRequirements = exports.navalNeedsCoast = exports.coastalCity = exports.replacedBy = exports.requiresResources = exports.requiresAdvance = void 0;
const Requirement_1 = require("@civ-clone/core-requirement/Requirement");
const TileImprovements_1 = require("../world/TileImprovements");
const Types_1 = require("./Types");
const requiredAdvances_1 = require("./lib/requiredAdvances");
const unitTable_1 = require("./unitTable");
// What Civilization III's units need and what replaces them, as the entries `Rules/City/build` makes its rules from.
/** The advance a city's player needs before it can build each unit: one rule each. */
exports.requiresAdvance = (0, Requirement_1.table)('civ3-unit:city/build/requires-advance', 'requires', requiredAdvances_1.default);
/** The resources a city must be joined to, all of them, before it can build each unit: one rule each. */
exports.requiresResources = unitTable_1.unitTable
    .filter(({ resources }) => resources !== undefined)
    .map(({ unit, resources }) => new Requirement_1.Requirement({
    id: `civ3-unit:city/build/requires-resources/${unit.name}`,
    subject: unit,
    relation: 'requires',
    targets: resources,
    range: 'city',
}));
/**
 * The unit each upgrades to: what a city that can build the one no longer offers the other for. The Civilopedia reads
 *  these. The rule is `Rules/City/build`'s, as it goes by the player's civilization.
 */
exports.replacedBy = (0, Requirement_1.table)('civ3-unit:unit/replaced-by', 'replacedBy', unitTable_1.unitTable.flatMap(({ unit, upgradesTo }) => upgradesTo === undefined ? [] : [[unit, upgradesTo]]));
/** A city on the coast, which `Rules/City/build`'s own rule decides. */
exports.coastalCity = new Requirement_1.Condition('civ3-unit:coastal-city');
/** Ships are only built in a coastal city. The rule is written by hand; this entry names it for the civilopedia. */
exports.navalNeedsCoast = new Requirement_1.Requirement({
    id: 'civ3-unit:city/build/naval-needs-coast',
    subject: Types_1.Naval,
    relation: 'requires',
    targets: [exports.coastalCity],
    range: 'city',
});
/** The entries `Rules/City/build`'s deriver makes rules from, in the order the rules were always registered. */
exports.buildRequirements = [
    ...exports.requiresAdvance,
    ...exports.requiresResources,
];
/**
 * A River, or River or water beside the tile, or irrigated land beside it that isn't a city, which `Rules/Unit/action`'s
 * own rule decides.
 */
exports.waterNearby = new Requirement_1.Condition('civ3-unit:water-nearby');
/**
 * A Worker irrigates only with water nearby. The action's rule (`civ3-unit:unit/action/improvement/Irrigation`) is
 * written by hand, and asks civ1-world's entries for the terrain; this entry names the water for the civilopedia. It
 * has an id of its own, as that rule refuses for other reasons too.
 */
exports.irrigationNeedsWater = new Requirement_1.Requirement({
    id: 'civ3-unit:unit/action/improvement/Irrigation/water-nearby',
    subject: TileImprovements_1.Irrigation,
    relation: 'requires',
    targets: [exports.waterNearby],
    range: 'tile',
});
/** The entries that only describe: no rule is made from them. */
exports.describedRequirements = [
    exports.navalNeedsCoast,
    ...exports.replacedBy,
    exports.irrigationNeedsWater,
];
exports.default = exports.buildRequirements;
//# sourceMappingURL=Requirements.js.map