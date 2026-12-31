"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Build_1 = require("@civ-clone/core-city-build/Rules/Build");
const Units_1 = require("../../../unit/Units");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const buildings_1 = require("../../../city-improvement/lib/buildings");
const army_1 = require("../../../unit/lib/army");
/** Only the city with the Military Academy builds armies, and only while its player has the cities for another. */
const getRules = (game) => [
    new Build_1.Build('civ3-leaders:city/build/army', Units_1.ArmyUnit, new Effect_1.default((city) => new Criterion_1.default(() => (0, buildings_1.activeBuildings)(city, game).some(({ entry }) => entry.makesArmies) && (0, army_1.mayHaveAnother)(city.player(), game)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=build.js.map