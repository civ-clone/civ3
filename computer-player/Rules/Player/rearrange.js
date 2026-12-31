"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.HUNGRY = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../../world/Yields");
const Priority_1 = require("@civ-clone/core-rule/Priority");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("../../../difficulty/isHuman");
const assignWorkers_1 = require("../../../city/lib/assignWorkers");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
/** A city with less food than this to spare looks for better tiles to work. */
exports.HUNGRY = 2;
/**
 * The shared computer players find work for a new citizen, and never move one: here, a city that hardly grows places
 *  them all afresh, as better tiles have been found or made since.
 */
const getRules = (game) => [
    new TurnStart_1.default('civ3-computer-player:player/turn-start/rearrange', 
    // After every city's state is settled for the turn, which is `Low`.
    new Priority_1.default(new Priorities_1.Low().value() + 1), new Criterion_1.default((player) => !(0, isBarbarian_1.default)(player) && !(0, isHuman_1.default)(player, game.clients)), new Effect_1.default((player) => game.cities
        .getByPlayer(player)
        .filter((city) => (0, reduceYields_1.reduceYield)(city.yields(), Yields_1.Food) < exports.HUNGRY)
        .forEach((city) => (0, assignWorkers_1.reassignWorkers)(city, game.playerWorlds, game.cityGrowth, game.workedTiles, game.specialists, game.availableSpecialists, game.rules)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=rearrange.js.map