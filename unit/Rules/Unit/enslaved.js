"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.ENSLAVES = void 0;
const Units_1 = require("../../Units");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Defeated_1 = require("@civ-clone/core-unit/Rules/Defeated");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Types_1 = require("../../Types");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const veteranPromotionRules_1 = require("@civ-clone/base-unit-veteran-promotion/lib/veteranPromotionRules");
const unitTable_1 = require("../../unitTable");
/** How often one that enslaves takes who it beat: ours, as no source gives the chance as more than "a third". */
exports.ENSLAVES = 1 / 3;
/** One that enslaves sometimes makes Workers of the land units it beats, and Privateers of the ships. */
const getRules = (game) => [
    new Defeated_1.default('civ3-unit:unit/defeated/enslave', new Criterion_1.default((loser, winner, action) => {
        var _a, _b, _c;
        return winner instanceof Unit_1.default &&
            !winner.destroyed() &&
            ((_c = (_b = (_a = (0, unitTable_1.unitEntry)(winner)) === null || _a === void 0 ? void 0 : _a.abilities) === null || _b === void 0 ? void 0 : _b.includes('enslaves')) !== null && _c !== void 0 ? _c : false) &&
            winner instanceof Types_1.Naval === loser instanceof Types_1.Naval &&
            !(0, isBarbarian_1.default)(loser.player()) &&
            (0, veteranPromotionRules_1.isBattle)(loser, winner, action);
    }), new Effect_1.default((loser, winner) => {
        if (game.rng() >= exports.ENSLAVES) {
            return;
        }
        const UnitType = winner instanceof Types_1.Naval ? Units_1.Privateer : Units_1.Workers, unit = new UnitType(null, winner.player(), winner.tile(), game.rules);
        unit.moves().set(0);
        game.engine.emit('unit:enslaved', winner, unit, loser);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=enslaved.js.map