"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const SpecialistAvailable_1 = require("@civ-clone/base-city-lifecycle/Rules/SpecialistAvailable");
const specialists_1 = require("../../lib/specialists");
/** Some kinds of specialist wait for an advance. */
const getRules = ({ playerResearch, }) => specialists_1.specialistTable
    .filter(({ advance }) => advance !== undefined)
    .map(({ advance, specialist }) => new SpecialistAvailable_1.default(`civ3-city:city/specialist-available/${specialist.name}`, new Criterion_1.default((city, SpecialistType) => SpecialistType === specialist), new Effect_1.default((city) => playerResearch.getByPlayer(city.player()).completed(advance)), new Description_1.default({
    type: 'allows_specialist',
    subject: advance,
    specialist,
})));
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=specialist-available.js.map