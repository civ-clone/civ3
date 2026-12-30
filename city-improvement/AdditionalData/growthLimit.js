"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAdditionalData = void 0;
const growthLimit_1 = require("../lib/growthLimit");
const AdditionalData_1 = require("@civ-clone/core-data-object/AdditionalData");
const CityGrowth_1 = require("@civ-clone/core-city-growth/CityGrowth");
/** What the city needs before it can grow past its size, so a renderer can say so. `null` when nothing holds it back. */
const getAdditionalData = (game) => [
    new AdditionalData_1.default(CityGrowth_1.default, 'limit', (cityGrowth) => {
        const limit = (0, growthLimit_1.growthLimit)(cityGrowth, game);
        return limit && { size: limit.size, needs: limit.needs.name };
    }),
];
exports.getAdditionalData = getAdditionalData;
exports.default = exports.getAdditionalData;
//# sourceMappingURL=growthLimit.js.map