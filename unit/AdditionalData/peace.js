"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAdditionalData = exports.STANDING_PEACE = void 0;
const Actions_1 = require("../Actions");
const AdditionalData_1 = require("@civ-clone/core-data-object/AdditionalData");
/**
 * What an order that breaks the peace would end. Civilizations are at peace from the day they meet, whether or not they
 *  have ever signed anything, so this is all that can be said of any of them.
 */
exports.STANDING_PEACE = 'standing-peace';
const getAdditionalData = () => [Actions_1.SneakAttack, Actions_1.SneakCaptureCity, Actions_1.SneakMove, Actions_1.SneakPillage].map((Action) => new AdditionalData_1.default(Action, 'treaty', () => exports.STANDING_PEACE));
exports.getAdditionalData = getAdditionalData;
exports.default = exports.getAdditionalData;
//# sourceMappingURL=peace.js.map