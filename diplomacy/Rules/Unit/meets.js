"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Types_1 = require("@civ-clone/library-unit/Types");
const RuleIds_1 = require("../../RuleIds");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Meets_1 = require("@civ-clone/library-diplomacy/Rules/Unit/Meets");
const MeetsBeside_1 = require("@civ-clone/library-diplomacy/Rules/Unit/MeetsBeside");
const playersMet_1 = require("@civ-clone/library-diplomacy/lib/playersMet");
const getRules = (dependencies) => [
    new MeetsBeside_1.default(RuleIds_1.MEETS_ON_LAND_RULE, new Effect_1.default((unit, other) => unit instanceof Types_1.Land &&
        unit.tile().isLand() &&
        !(other instanceof Types_1.Air) &&
        other.tile().isLand())),
    new Meets_1.default(RuleIds_1.MEETS_NEIGHBOURS_RULE, new Criterion_1.default((unit) => unit instanceof Types_1.Land), new Effect_1.default((unit) => (0, playersMet_1.neighboursMet)(unit, dependencies.unitRegistry, dependencies.ruleRegistry))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=meets.js.map