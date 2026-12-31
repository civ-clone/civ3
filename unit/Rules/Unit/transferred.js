"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Engine_1 = require("@civ-clone/core-engine/Engine");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const startAfresh_1 = require("../../lib/startAfresh");
const UnitImprovementRegistry_1 = require("@civ-clone/core-unit-improvement/UnitImprovementRegistry");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const RuleIds_1 = require("../../RuleIds");
const Transferred_1 = require("@civ-clone/core-unit/Rules/Transferred");
const getRules = (unitImprovementRegistry = UnitImprovementRegistry_1.instance, engine = Engine_1.instance, ruleRegistry = RuleRegistry_1.instance) => [
    new Transferred_1.default(RuleIds_1.START_AFRESH_RULE, new Effect_1.default((unit) => (0, startAfresh_1.default)(unit, false, unitImprovementRegistry, ruleRegistry))),
    new Transferred_1.default('civ3-unit:unit/transferred/emit', new Effect_1.default((unit, player, previousPlayer) => {
        engine.emit('unit:transferred', unit, player, previousPlayer);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=transferred.js.map