"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.homesickIn = void 0;
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../Yields");
const standing_1 = require("../../../diplomacy/lib/standing");
const Foreigners_1 = require("../../Foreigners");
/**
 * How many of `city`'s citizens are unhappy as its owner is at war with their own people. No source has the number, so
 *  that it is each of them is mine. Those who resist have no mood.
 */
const homesickIn = (city, game) => game
    .extension(Foreigners_1.foreigners)
    .getByCity(city)
    .filter((people) => people.citizens() > people.resisting())
    .filter((people) => (0, standing_1.atWar)({ interactionRegistry: game.interactions }, city.player(), people.player()))
    .reduce((total, people) => total + people.citizens() - people.resisting(), 0);
exports.homesickIn = homesickIn;
const getRules = (game) => [
    new Yield_1.default('civ3-culture:city/yield/homeland', new Criterion_1.default((city) => game.extension(Foreigners_1.foreigners).getByCity(city).length > 0), new Effect_1.default((city) => {
        const homesick = (0, exports.homesickIn)(city, game);
        return homesick > 0 ? [new Yields_1.HomelandUnhappiness(homesick)] : [];
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=homeland.js.map