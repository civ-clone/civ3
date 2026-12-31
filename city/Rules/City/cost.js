"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.FOOD_EATEN = void 0;
const Yields_1 = require("../../Yields");
const specialists_1 = require("../../lib/specialists");
const Specialists_1 = require("../../Specialists");
const CityImprovements_1 = require("../../../city-improvement/CityImprovements");
const CityImprovement_1 = require("@civ-clone/core-city-improvement/CityImprovement");
const Cost_1 = require("@civ-clone/core-city/Rules/Cost");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const resisting_1 = require("../../../culture/lib/resisting");
/** What a citizen eats a turn, but for those who resist, who go without. */
exports.FOOD_EATEN = 2;
const getRules = (game) => {
    const { cityBuilds, cityGrowth } = game;
    return [
        new Cost_1.default('civ3-city:city/cost/population-support-food', new Effect_1.default((city) => new Yields_1.PopulationSupportFood((cityGrowth.getByCity(city).size() - (0, resisting_1.default)(city, game)) *
            exports.FOOD_EATEN))),
        // Here, and not among the city's yields, as no building multiplies them; and first, as the Entertainers' faces are
        //  counted with the rest.
        ...specialists_1.specialistTable
            .filter(({ gives }) => gives !== undefined)
            .map(({ gives, specialist }) => {
            const [YieldType, value] = gives;
            return new Cost_1.default(`civ3-city:city/cost/specialist/${specialist.name}`, new Priority_1.default(0), // X High
            new Criterion_1.default((city) => (0, specialists_1.countOf)(city, specialist, game) > 0), new Effect_1.default((city) => new YieldType((0, specialists_1.countOf)(city, specialist, game) * value, specialist.name)));
        }),
        new Cost_1.default('civ3-city:city/cost/specialist/CivilEngineer', new Priority_1.default(0), // X High
        new Criterion_1.default((city) => (0, specialists_1.totalOf)(city, 'builds', game) > 0), new Criterion_1.default((city) => {
            var _a, _b;
            const building = (_b = (_a = cityBuilds.getByCity(city)) === null || _a === void 0 ? void 0 : _a.building()) === null || _b === void 0 ? void 0 : _b.item();
            return (building !== undefined &&
                building !== CityImprovements_1.Capitalization &&
                building.prototype instanceof CityImprovement_1.default);
        }), new Effect_1.default((city) => new Yields_1.Production((0, specialists_1.totalOf)(city, 'builds', game), Specialists_1.CivilEngineer.name))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=cost.js.map