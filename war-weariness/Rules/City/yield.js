"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.wearyIn = void 0;
const Yields_1 = require("../../Yields");
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const buildings_1 = require("../../../city-improvement/lib/buildings");
const governmentOf_1 = require("../../../government/lib/governmentOf");
const points_1 = require("../../lib/points");
const resisting_1 = require("../../../culture/lib/resisting");
const WarWeariness_1 = require("../../WarWeariness");
const calmsEverywhere = buildings_1.allBuildings.filter(({ warWearinessEverywhere }) => warWearinessEverywhere !== undefined);
/** How many of a city's citizens its owner's wars make unhappy, or, fewer than none, happy. */
const wearyIn = (city, game) => {
    const player = city.player(), wars = game
        .extension(WarWeariness_1.warWeariness)
        .getByPlayer(player)
        .filter((war) => war.points() !== 0);
    if (wars.length === 0) {
        return 0;
    }
    const size = game.cityGrowth.getByCity(city).size() - (0, resisting_1.default)(city, game), minded = (0, governmentOf_1.default)(player, game).warWeariness, share = (percent) => Math.sign(percent) * Math.floor((size * Math.abs(percent)) / 100), counts = wars.map((war) => share((0, points_1.percentFrom)(war.points(), minded))), weary = counts
        .filter((count) => count > 0)
        .reduce((total, count) => total + count, 0);
    if (weary === 0) {
        return Math.min(0, ...counts);
    }
    const calmed = (0, buildings_1.activeBuildings)(city, game).reduce((total, { entry }) => { var _a; return total + share((_a = entry.warWearinessPercent) !== null && _a !== void 0 ? _a : 0); }, 0) +
        calmsEverywhere
            .filter((entry) => (0, buildings_1.playerHas)(player, entry, game) !== null)
            .reduce((total, entry) => total + entry.warWearinessEverywhere, 0);
    return Math.min(size, Math.max(0, weary - calmed));
};
exports.wearyIn = wearyIn;
const getRules = (game) => [
    new Yield_1.default('civ3-war-weariness:city/yield/war', new Criterion_1.default((city) => game.extension(WarWeariness_1.warWeariness).getByPlayer(city.player()).length > 0), new Effect_1.default((city) => {
        const weary = (0, exports.wearyIn)(city, game);
        return weary > 0
            ? [new Yields_1.WarUnhappiness(weary)]
            : weary < 0
                ? [new Yields_1.WarHappiness(-weary)]
                : [];
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map