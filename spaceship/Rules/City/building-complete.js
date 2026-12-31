"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const ship_1 = require("../../lib/ship");
const SmallWonders_1 = require("../../../wonder/SmallWonders");
const BulidingComplete_1 = require("@civ-clone/core-city-build/Rules/BulidingComplete");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Part_1 = require("@civ-clone/core-spaceship/Part");
const getRules = (game) => [
    new BulidingComplete_1.default('civ3-spaceship:city/building-complete/programme', new Criterion_1.default((cityBuild, built) => built instanceof SmallWonders_1.ApolloProgramme), new Effect_1.default((cityBuild) => {
        (0, ship_1.shipFor)(cityBuild.city().player(), game);
    })),
    // The player's other cities stop building what the ship now has.
    new BulidingComplete_1.default('civ3-spaceship:city/building-complete/part', new Criterion_1.default((cityBuild, built) => built instanceof Part_1.default), new Effect_1.default((cityBuild, built) => {
        const player = cityBuild.city().player(), spaceship = (0, ship_1.shipFor)(player, game);
        if (spaceship.launched() !== false) {
            return;
        }
        spaceship.add(built);
        game.cities
            .getByPlayer(player)
            .map((city) => game.cityBuilds.getByCity(city))
            .filter((other) => {
            var _a;
            return other !== cityBuild &&
                ((_a = other.building()) === null || _a === void 0 ? void 0 : _a.item()) === built.constructor;
        })
            .forEach((other) => other.revalidate());
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=building-complete.js.map