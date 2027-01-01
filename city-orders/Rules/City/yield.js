"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Yields_1 = require("../../Yields");
const CityStrain_1 = require("../../CityStrain");
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
/** One citizen is unhappy for every citizen spent or drafted that is still remembered, and every one won over by propaganda. */
const getRules = (game) => [
    new Yield_1.default('civ3-city-orders:city/yield/strain', new Criterion_1.default((city) => game.extension(CityStrain_1.cityStrains).getByCity(city) !== null), new Effect_1.default((city) => {
        const strain = game.extension(CityStrain_1.cityStrains).getByCity(city), size = game.cityGrowth.getByCity(city).size(), unhappy = (turns) => Math.min(size, Math.ceil(turns / CityStrain_1.TURNS_A_CITIZEN));
        return [
            new Yields_1.HurryUnhappiness(unhappy(strain.hurried())),
            new Yields_1.DraftUnhappiness(unhappy(strain.drafted())),
            new Yields_1.PropagandaUnhappiness(Math.min(size, strain.swayed())),
        ].filter((face) => face.value() > 0);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map