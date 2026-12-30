"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAdditionalData = void 0;
const strength_1 = require("../Rules/Unit/strength");
const AdditionalData_1 = require("@civ-clone/core-data-object/AdditionalData");
const Unit_1 = require("@civ-clone/core-unit/Unit");
/** What the unit's defence is multiplied by where it stands, from the rule its battles use, or `null` for nothing. */
const getAdditionalData = (game) => [
    new AdditionalData_1.default(Unit_1.default, 'defenceBonus', (unit) => {
        const bonuses = (0, strength_1.defenceBonuses)(unit, null, game);
        return bonuses.length === 0
            ? null
            : {
                multiplier: 1 +
                    bonuses.reduce((total, [, percent]) => total + percent, 0) / 100,
                sources: bonuses.map(([name, percent]) => ({
                    name,
                    multiplier: 1 + percent / 100,
                })),
            };
    }),
];
exports.getAdditionalData = getAdditionalData;
exports.default = exports.getAdditionalData;
//# sourceMappingURL=defenceBonus.js.map