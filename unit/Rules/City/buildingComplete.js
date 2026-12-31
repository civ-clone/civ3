"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const RuleIds_1 = require("../../RuleIds");
const BulidingComplete_1 = require("@civ-clone/core-city-build/Rules/BulidingComplete");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const isHuman_1 = require("../../../difficulty/isHuman");
const hold_1 = require("./hold");
const getRules = ({ cityGrowth, clients, }) => [
    // A computer player's city, and one on Auto, chooses again. High, before the completion is announced, so that the
    //  announcement can tell the city carried on.
    new BulidingComplete_1.default(RuleIds_1.REPEAT_UNIT_RULE, new High_1.default(), new Criterion_1.default((cityBuild, buildItem) => buildItem instanceof Unit_1.default &&
        !cityBuild.auto() &&
        (0, isHuman_1.default)(cityBuild.city().player(), clients)), new Effect_1.default((cityBuild, buildItem) => {
        const UnitType = buildItem.constructor;
        if (cityBuild.building() === null && cityBuild.getAvailable(UnitType)) {
            cityBuild.build(UnitType);
        }
    })),
    new BulidingComplete_1.default(RuleIds_1.POPULATION_COST_RULE, new Criterion_1.default((cityBuild, buildItem) => (0, hold_1.populationCost)(buildItem.constructor) > 0), new Effect_1.default((cityBuild, buildItem) => {
        const growth = cityGrowth.getByCity(cityBuild.city());
        for (let citizens = (0, hold_1.populationCost)(buildItem.constructor); citizens > 0 && growth.size() > 1; citizens--) {
            growth.shrink(buildItem);
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=buildingComplete.js.map