"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Created_1 = require("@civ-clone/core-city-improvement/Rules/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const buildings_1 = require("../../../city-improvement/lib/buildings");
const CityHeritage_1 = require("../../CityHeritage");
/** The year a building was built is kept for one that makes culture. */
const getRules = (game) => [
    new Created_1.default('civ3-culture:city-improvement/created/built-in', new Criterion_1.default((building) => {
        var _a;
        return ((_a = (0, buildings_1.buildingEntry)(building.constructor)) === null || _a === void 0 ? void 0 : _a.culture) !== undefined;
    }), new Effect_1.default((building) => game
        .extension(CityHeritage_1.cityHeritages)
        .forCity(building.city())
        .record(building.constructor.name, game.year.value()))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=buildings.js.map