"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Destroyed_1 = require("@civ-clone/core-city/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Transferred_1 = require("@civ-clone/core-city/Rules/Transferred");
const CityStrain_1 = require("../../CityStrain");
/** What a city's people held against one owner, they don't hold against the next. */
const getRules = (game) => {
    const forget = new Effect_1.default((city) => {
        const strain = game.extension(CityStrain_1.cityStrains).getByCity(city);
        if (strain !== null) {
            game.extension(CityStrain_1.cityStrains).unregister(strain);
        }
    });
    return [
        new Captured_1.default('civ3-city-orders:city/captured/strain', forget),
        new Destroyed_1.default('civ3-city-orders:city/destroyed/strain', forget),
        new Transferred_1.default('civ3-city-orders:city/transferred/strain', forget),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=lost.js.map