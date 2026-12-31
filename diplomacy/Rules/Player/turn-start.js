"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Effect_1 = require("@civ-clone/core-rule/Effect");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const warCall_1 = require("../../lib/warCall");
const contact_1 = require("../../lib/contact");
const shamPeace_1 = require("@civ-clone/base-diplomacy/lib/shamPeace");
const getRules = (dependencies, random, engine = null) => [
    new TurnStart_1.default('civ3-diplomacy:player/turn-start/contact', new Effect_1.default((player) => (0, contact_1.default)(dependencies).lookRoundAll(player))),
    new TurnStart_1.default('civ3-diplomacy:player/turn-start/drop-sham-peace', new Effect_1.default((player) => (0, shamPeace_1.default)(dependencies, player, random, 1 / 3))),
    new TurnStart_1.default('civ3-diplomacy:player/turn-start/call-to-war', new Effect_1.default((player) => (0, warCall_1.default)(dependencies, player).forEach((person) => {
        engine === null || engine === void 0 ? void 0 : engine.emit('civ3-diplomacy:audience-due', player, person);
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map