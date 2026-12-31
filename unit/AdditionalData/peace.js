"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAdditionalData = exports.STANDING_PEACE = void 0;
const Actions_1 = require("../Actions");
const AdditionalData_1 = require("@civ-clone/core-data-object/AdditionalData");
const signedPeace_1 = require("../../diplomacy/lib/signedPeace");
/**
 * What an order that breaks the peace would end, where it is one that the two never signed: civilizations are at peace
 *  from the day they meet. `null` for one they did sign, which every game has words for, and which costs more to break.
 */
exports.STANDING_PEACE = 'standing-peace';
const getAdditionalData = (game) => [Actions_1.SneakAttack, Actions_1.SneakCaptureCity, Actions_1.SneakMove, Actions_1.SneakPillage].map((Action) => new AdditionalData_1.default(Action, 'treaty', (action) => {
    const enemy = action.enemy();
    return enemy !== undefined &&
        (0, signedPeace_1.haveSignedPeace)(game, action.unit().player(), enemy)
        ? null
        : exports.STANDING_PEACE;
}));
exports.getAdditionalData = getAdditionalData;
exports.default = exports.getAdditionalData;
//# sourceMappingURL=peace.js.map