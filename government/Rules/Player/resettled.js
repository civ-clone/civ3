"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.RESETTLED = void 0;
const Changed_1 = require("@civ-clone/core-government/Rules/Changed");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const governmentTable_1 = require("../../governmentTable");
const size_1 = require("../../../city/lib/size");
/** How many people a town, a city and a metropolis each lose. */
exports.RESETTLED = [1, 2, 3];
/** As Fascism begins, each city loses people, but never its last. */
const getRules = (game) => [
    new Changed_1.default('civ3-government:player/government-changed/resettled', new Criterion_1.default((player, government, previous) => previous !== null &&
        previous.constructor !== government.constructor &&
        (0, governmentTable_1.governmentEntry)(government).resettles === true), new Effect_1.default((player, government) => {
        game.cities
            .getByPlayer(player)
            .filter((city) => !city.destroyed())
            .forEach((city) => {
            const growth = game.cityGrowth.getByCity(city), lost = Math.min(growth.size() - 1, exports.RESETTLED[(0, size_1.sizeClass)(growth.size())]);
            Array.from({ length: Math.max(0, lost) }).forEach(() => growth.shrink(government));
        });
        game.engine.emit('player:resettled', player);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=resettled.js.map