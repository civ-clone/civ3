"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Build_1 = require("@civ-clone/core-city-build/Rules/Build");
const SmallWonders_1 = require("../../../wonder/SmallWonders");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Part_1 = require("@civ-clone/core-spaceship/Part");
const ship_1 = require("../../lib/ship");
const isPart = new Criterion_1.default((city, BuildItem) => Object.prototype.isPrototypeOf.call(Part_1.default, BuildItem));
/** Parts need the player's own Apollo Programme, and a ship that is still being built and hasn't the part yet. */
const getRules = (game) => [
    new Build_1.Build('civ3-spaceship:city/build/requires-programme', Part_1.default, isPart, new Effect_1.default((city) => new Criterion_1.default(() => game.cityImprovements
        .getByType(SmallWonders_1.ApolloProgramme)
        .some((programme) => programme.city().player() === city.player())))),
    new Build_1.Build('civ3-spaceship:city/build/missing-part', Part_1.default, isPart, new Effect_1.default((city, BuildItem) => new Criterion_1.default(() => {
        const spaceship = game.spaceships.getActiveByPlayer(city.player());
        return (spaceship === null ||
            (spaceship.launched() === false &&
                !(0, ship_1.hasPart)(spaceship, BuildItem)));
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=build.js.map