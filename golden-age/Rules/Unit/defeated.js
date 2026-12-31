"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const only_1 = require("../../lib/only");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Defeated_1 = require("@civ-clone/core-unit/Rules/Defeated");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const veteranPromotionRules_1 = require("@civ-clone/base-unit-veteran-promotion/lib/veteranPromotionRules");
const unitTable_1 = require("../../../unit/unitTable");
/** A civilization's own unit's first win over another civilization starts its golden age. */
const getRules = (game) => [
    new Defeated_1.default('civ3-golden-age:unit/defeated/golden-age', new Criterion_1.default((loser, winner, action) => {
        var _a, _b;
        return winner instanceof Unit_1.default &&
            (0, veteranPromotionRules_1.isBattle)(loser, winner, action) &&
            !(0, isBarbarian_1.default)(loser.player()) &&
            ((_a = (0, unitTable_1.unitEntry)(winner.constructor)) === null || _a === void 0 ? void 0 : _a.civilization) ===
                ((_b = winner.player().civilization()) === null || _b === void 0 ? void 0 : _b.constructor) &&
            (0, only_1.stillToCome)(winner.player(), game);
    }), new Effect_1.default((loser, winner) => (0, only_1.startTheirs)(winner.player(), only_1.OWN_UNIT, game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=defeated.js.map