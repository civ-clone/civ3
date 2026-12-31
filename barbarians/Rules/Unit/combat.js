"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const RuleIds_1 = require("../../RuleIds");
const Strength_1 = require("@civ-clone/core-unit/Rules/Strength");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("../../../difficulty/isHuman");
const level_1 = require("../../../difficulty/level");
/** A person's units fight barbarians the better the easier the level. */
const getRules = ({ clients, difficulty, }) => [
    new Strength_1.default(RuleIds_1.STRENGTH_RULE, new Criterion_1.default((attacker, defender) => (0, isBarbarian_1.default)(defender.player()) && (0, isHuman_1.default)(attacker.player(), clients)), new Effect_1.default((attacker, defender, attack, defence) => attack.add((attacker.attack().value() *
        (0, level_1.levelNumbers)(difficulty).barbarianBonus) /
        100, 'Difficulty'))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=combat.js.map