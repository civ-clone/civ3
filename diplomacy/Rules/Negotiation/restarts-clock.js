"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const audience_1 = require("../../lib/audience");
const warCall_1 = require("../../lib/warCall");
const RuleIds_1 = require("../../RuleIds");
const OpenedTalks_1 = require("@civ-clone/base-diplomacy/OpenedTalks");
const RestartsClock_1 = require("./RestartsClock");
const getRules = (dependencies) => [
    new RestartsClock_1.default(RuleIds_1.RESTARTS_CLOCK_RULE, new Criterion_1.default((negotiation) => negotiation instanceof OpenedTalks_1.default ||
        (0, audience_1.wasAudience)(dependencies, negotiation) ||
        (0, warCall_1.warCallIn)(dependencies, negotiation) !== null), new Effect_1.default(() => false)),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=restarts-clock.js.map