"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAdditionalData = void 0;
const AdditionalData_1 = require("@civ-clone/core-data-object/AdditionalData");
const FoundsCities_1 = require("@civ-clone/base-unit-trait-founds-cities/FoundsCities");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const growthLimit_1 = require("../../city-improvement/lib/growthLimit");
/** Why a unit in one of its player's cities isn't offered to join it, or `null` when there is nothing to explain. */
const getAdditionalData = (game) => [
    new AdditionalData_1.default(Unit_1.default, 'joinCityRefusal', (unit) => {
        const city = game.cities.getByTile(unit.tile());
        if (!unit.hasTrait(FoundsCities_1.default) ||
            city === null ||
            city.player() !== unit.player()) {
            return null;
        }
        const limit = (0, growthLimit_1.default)(game.cityGrowth.getByCity(city), game);
        return limit === null ? null : { reason: 'too-large', size: limit.size };
    }),
];
exports.getAdditionalData = getAdditionalData;
exports.default = exports.getAdditionalData;
//# sourceMappingURL=joinCityRefusal.js.map