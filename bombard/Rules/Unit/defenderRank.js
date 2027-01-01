"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const DefenderRank_1 = require("@civ-clone/core-unit/Rules/DefenderRank");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const stealth_1 = require("../../lib/stealth");
const getRules = () => [
    // Whoever a stealth attack picked defends. Otherwise the best of them does, as with no rule at all.
    new DefenderRank_1.default('civ3-bombard:unit/defender-rank/picked', new Criterion_1.default((attacker, candidate) => (0, stealth_1.aimOf)(attacker) === candidate), new Effect_1.default(() => Infinity)),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=defenderRank.js.map