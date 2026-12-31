"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const cityStatus_1 = require("../../lib/cityStatus");
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Transferred_1 = require("@civ-clone/core-city/Rules/Transferred");
const cityStatus_2 = require("@civ-clone/base-city-happiness-status/lib/cityStatus");
/** A city that changes hands starts neither in disorder nor celebrating for its new owner, who is told of neither ending. */
const getRules = ({ pendingEffects, }) => {
    const forget = (city) => (0, cityStatus_2.forgetCityStatuses)(city, [cityStatus_1.CIVIL_DISORDER, cityStatus_1.LEADER_CELEBRATION], pendingEffects);
    return [
        new Captured_1.default('civ3-city-happiness:city/captured/forget-status', new Priorities_1.High(), new Effect_1.default(forget)),
        new Transferred_1.default('civ3-city-happiness:city/transferred/forget-status', new Priorities_1.High(), new Effect_1.default(forget)),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=captured.js.map