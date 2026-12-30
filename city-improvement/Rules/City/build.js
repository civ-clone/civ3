"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.siteRules = exports.notBuiltRule = void 0;
const Build_1 = require("@civ-clone/core-city-build/Rules/Build");
const buildings_1 = require("../../lib/buildings");
const CityImprovements_1 = require("../../CityImprovements");
const CityImprovement_1 = require("@civ-clone/core-city-improvement/CityImprovement");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const freshWater_1 = require("../../../world/lib/freshWater");
const site_1 = require("../../lib/site");
const build_1 = require("@civ-clone/base-city-improvement-rules/lib/build");
/** A city has one of each building, whether it built it or a Wonder gives it. */
const notBuiltRule = (game) => new Build_1.Build('civ3-city-improvement:city/build/not-built', CityImprovement_1.default, new Effect_1.default((city, BuildItem) => new Criterion_1.default(() => {
    const Building = BuildItem;
    return (!game.cityImprovements
        .getByCity(city)
        .some((building) => building instanceof Building) &&
        !(0, buildings_1.hasActive)(city, Building, game));
})));
exports.notBuiltRule = notBuiltRule;
/**
 * What the buildings in `table` need that no requirement says: where their city is, a government, and several of another
 *  building across the player's cities.
 */
const siteRules = (table, area, game) => table.flatMap(({ building, site, government, needs = [] }) => [
    ...(site === undefined
        ? []
        : [
            (0, build_1.siteRule)(`${area}:city/build/site/${building.name}`, building, (city) => (0, site_1.isAtSite)(city, site, game.terrainFeatures)),
        ]),
    ...(government === undefined
        ? []
        : [
            (0, build_1.siteRule)(`${area}:city/build/government/${building.name}`, building, (city) => game.playerGovernments.getByPlayer(city.player()).is(government)),
        ]),
    ...needs
        .filter(([, count]) => count > 1)
        .map(([Needed, count]) => (0, build_1.siteRule)(`${area}:city/build/several/${building.name}`, building, (city) => (0, buildings_1.playerBuildings)(city.player(), game).filter(({ entry }) => entry.building === Needed).length >= count)),
]);
exports.siteRules = siteRules;
const getRules = (table, game) => [
    // A city with fresh water has no use for an Aqueduct.
    (0, build_1.siteRule)('civ3-city-improvement:city/build/aqueduct-needed', CityImprovements_1.Aqueduct, (city) => !(0, freshWater_1.hasFreshWater)(city.tile(), game.terrainFeatures)),
    ...(0, exports.siteRules)(table, 'civ3-city-improvement', game),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=build.js.map