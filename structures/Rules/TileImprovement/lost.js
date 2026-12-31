"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Structures_1 = require("../../Structures");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Pillaged_1 = require("@civ-clone/core-tile-improvement/Rules/Pillaged");
const Removed_1 = require("@civ-clone/core-tile-improvement/Rules/Removed");
const groundAircraft_1 = require("../../lib/groundAircraft");
/** What is based at an Airfield is lost with it. */
const getRules = (game) => {
    const isAirfield = new Criterion_1.default((tile, improvement) => improvement instanceof Structures_1.Airfield), ground = new Effect_1.default((tile, improvement) => (0, groundAircraft_1.default)(improvement.player(), tile, game));
    return [
        new Pillaged_1.default('civ3-structures:tile-improvement/pillaged/aircraft-lost', isAirfield, ground),
        new Removed_1.default('civ3-structures:tile-improvement/removed/aircraft-lost', isAirfield, ground),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=lost.js.map