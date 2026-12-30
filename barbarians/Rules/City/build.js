"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.barbarianUnit = void 0;
const Build_1 = require("@civ-clone/core-city-build/Rules/Build");
const Units_1 = require("../../../unit/Units");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Advances_1 = require("../../../science/Advances");
const RuleIds_1 = require("../../RuleIds");
const anyoneHas_1 = require("../../lib/anyoneHas");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
/** The one unit a barbarian city builds. */
const barbarianUnit = (playerResearchRegistry) => (0, anyoneHas_1.default)(playerResearchRegistry, Advances_1.HorsebackRiding) ? Units_1.Horseman : Units_1.Warrior;
exports.barbarianUnit = barbarianUnit;
/** What a barbarian city may build: `barbarianUnit`, and nothing else. */
const getRules = (playerResearchRegistry) => [
    new Build_1.Build(RuleIds_1.RAIDERS_ONLY_RULE, new Criterion_1.default((city) => (0, isBarbarian_1.default)(city.player())), new Effect_1.default((city, Item) => new Criterion_1.default(() => Item ===
        (0, exports.barbarianUnit)(playerResearchRegistry)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=build.js.map