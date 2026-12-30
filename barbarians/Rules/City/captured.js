"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
/** Barbarians don't keep a city they take: they sack it, and it is gone. */
const getRules = () => [
    new Captured_1.default('civ3-barbarians:city/captured/sack', 
    // Once it has been plundered, and may have been destroyed already.
    new Low_1.default(), new Criterion_1.default((city, captor) => (0, isBarbarian_1.default)(captor)), new Effect_1.default((city, captor) => {
        if (!city.destroyed()) {
            city.destroy(captor);
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=captured.js.map