"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const RuleIds_1 = require("../../RuleIds");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Types_1 = require("@civ-clone/library-unit/Types");
const MakesContact_1 = require("./MakesContact");
const playersMet_1 = require("@civ-clone/library-diplomacy/lib/playersMet");
const getRules = (dependencies) => [
    new MakesContact_1.default(RuleIds_1.CONTACT_ON_LAND_RULE, 
    // `neighboursMet` asks the same of each neighbour: this saves the asking for a ship or an aircraft.
    new Criterion_1.default((unit) => unit instanceof Types_1.Land && unit.tile().isLand()), new Effect_1.default((unit) => (0, playersMet_1.neighboursMet)(unit, dependencies.unitRegistry, dependencies.ruleRegistry))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=makes-contact.js.map