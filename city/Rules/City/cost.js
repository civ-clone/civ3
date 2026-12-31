"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.FOOD_EATEN = exports.specialistYields = void 0;
const Specialists_1 = require("@civ-clone/library-city/Specialists");
const Yields_1 = require("../../Yields");
const Cost_1 = require("@civ-clone/core-city/Rules/Cost");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const resisting_1 = require("../../../culture/lib/resisting");
/** What each specialist gives. */
exports.specialistYields = [
    [Specialists_1.Entertainer, Yields_1.Luxuries, 1],
    [Specialists_1.TaxCollector, Yields_1.Gold, 2],
    [Specialists_1.Scientist, Yields_1.Research, 3],
];
/** What a citizen eats a turn, but for those who resist, who go without. */
exports.FOOD_EATEN = 2;
const getRules = (game) => {
    const { cityGrowth, specialists } = game;
    return [
        new Cost_1.default('civ3-city:city/cost/population-support-food', new Effect_1.default((city) => new Yields_1.PopulationSupportFood((cityGrowth.getByCity(city).size() - (0, resisting_1.default)(city, game)) *
            exports.FOOD_EATEN))),
        // Here, and not among the city's yields, as no building multiplies them; and first, as the Entertainers' faces are
        //  counted with the rest.
        ...exports.specialistYields.map(([SpecialistType, YieldType, value]) => new Cost_1.default(`civ3-city:city/cost/specialist/${SpecialistType.name}`, new Priority_1.default(0), // X High
        new Criterion_1.default((city) => specialists
            .getByCity(city)
            .some((specialist) => specialist instanceof SpecialistType)), new Effect_1.default((city) => new YieldType(specialists
            .getByCity(city)
            .filter((specialist) => specialist instanceof SpecialistType)
            .length * value, SpecialistType.name)))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=cost.js.map