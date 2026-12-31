"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const RuleIds_1 = require("../../RuleIds");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const LeaderMet_1 = require("@civ-clone/base-unit-action-meet-with-leader/Rules/LeaderMet");
const audience_1 = require("../../lib/audience");
const isHuman_1 = require("../../../difficulty/isHuman");
const getRules = (dependencies) => [
    new LeaderMet_1.default(RuleIds_1.DIPLOMAT_AUDIENCE_RULE, new Criterion_1.default((unit, player) => (0, isHuman_1.default)(unit.player(), dependencies.clientRegistry) &&
        !(0, isHuman_1.default)(player, dependencies.clientRegistry)), new Effect_1.default((unit, player) => (0, audience_1.audienceAsked)(dependencies, unit.player(), player))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=leader-met.js.map