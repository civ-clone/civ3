"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isDefeated = void 0;
const FoundsCities_1 = require("@civ-clone/base-unit-trait-founds-cities/FoundsCities");
const isDefeated_1 = require("@civ-clone/base-player/lib/isDefeated");
const isHuman_1 = require("../../difficulty/isHuman");
const isDefeated = (player, cityRegistry, unitRegistry, clientRegistry, leaving = null, settlersKeepAlive = (0, isHuman_1.default)(player, clientRegistry)) => (0, isDefeated_1.default)(player, cityRegistry, unitRegistry, leaving, settlersKeepAlive
    ? (unit) => unit.hasTrait(FoundsCities_1.default)
    : null);
exports.isDefeated = isDefeated;
exports.default = exports.isDefeated;
//# sourceMappingURL=isDefeated.js.map