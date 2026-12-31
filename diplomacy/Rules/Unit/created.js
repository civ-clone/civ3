"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Created_1 = require("@civ-clone/core-unit/Rules/Created");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const contact_1 = require("../../lib/contact");
const getRules = (dependencies) => [
    new Created_1.default('civ3-diplomacy:unit/created/contact', new Low_1.default(), new Effect_1.default((unit) => (0, contact_1.default)(dependencies).lookRound(unit))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=created.js.map