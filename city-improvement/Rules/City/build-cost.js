"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.costRules = exports.palaceCost = exports.DEAREST_PALACE = void 0;
const BuildCost_1 = require("@civ-clone/core-city-build/Rules/BuildCost");
const BuildCostModifier_1 = require("@civ-clone/core-city-build/Rules/BuildCostModifier");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const CityImprovements_1 = require("../../CityImprovements");
const Wonder_1 = require("@civ-clone/core-wonder/Wonder");
const buildings_1 = require("../../lib/buildings");
const described_1 = require("../../lib/described");
const describedRule_1 = require("../../../unit/lib/describedRule");
const Description_1 = require("@civ-clone/core-rule/Description");
const hasCivilizationTrait_1 = require("../../../civilization/lib/hasCivilizationTrait");
const worldSize_1 = require("../../../world/lib/worldSize");
/** The most a Palace costs. */
exports.DEAREST_PALACE = 1000;
/**
 * What moving the Palace costs an empire of `cities` cities, where the world's size suits `optimal`: a hundred for each
 *  sixth of that number, between the rules' least and `DEAREST_PALACE`.
 */
const palaceCost = (cities, optimal, least) => Math.min(exports.DEAREST_PALACE, Math.max(least, Math.floor((cities * 6) / optimal) * 100));
exports.palaceCost = palaceCost;
/** What each in `table` costs, with what it does that no other rule says (`describedBuilding`). */
const costRules = (table, area) => table
    // Wealth, which has none, has a rule of its own.
    .filter(({ cost }) => cost > 0)
    .flatMap((entry) => {
    const effects = (0, described_1.default)(entry), rules = (0, BuildCost_1.buildCosts)([[entry.building, entry.cost]], `${area}:city/build-cost`);
    return effects.length === 0
        ? rules
        : rules.map((rule, index) => index === 0
            ? (0, describedRule_1.default)(rule, new Description_1.default(...effects))
            : rule);
});
exports.costRules = costRules;
const entryOf = (buildItem) => (0, buildings_1.buildingEntry)(buildItem.item());
const isWonder = ({ building }) => Object.prototype.isPrototypeOf.call(Wonder_1.default, building);
const getRules = (table, game) => [
    ...(0, exports.costRules)(table, 'civ3-city-improvement'),
    // First, as the traits and the level then lower or raise it.
    new BuildCostModifier_1.default('civ3-city-improvement:city/build-cost/palace', new Priorities_1.High(), new Criterion_1.default((buildItem, city) => city !== null &&
        buildItem.item() === CityImprovements_1.Palace), new Effect_1.default((buildItem, city, cost) => (0, exports.palaceCost)(game.cities.getByPlayer(city.player()).length, (0, worldSize_1.worldSizeOf)(city.tile().map()).optimalCities, cost))),
    // A building that suits one of its civilization's traits costs half. The rules mark some for the Commercial too, but
    //  nothing is cheaper for them; nor are Great Wonders for anybody.
    new BuildCostModifier_1.default('civ3-city-improvement:city/build-cost/trait', new Criterion_1.default((buildItem, city) => {
        var _a;
        const entry = entryOf(buildItem);
        return (city !== null &&
            entry !== null &&
            !isWonder(entry) &&
            ((_a = entry.traits) !== null && _a !== void 0 ? _a : []).some((trait) => trait !== 'commercial' && (0, hasCivilizationTrait_1.hasCivilizationTrait)(city.player(), trait)));
    }), new Effect_1.default((buildItem, city, cost) => Math.floor(cost / 2))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=build-cost.js.map