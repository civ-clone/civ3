"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.opensVillages = void 0;
const Air_1 = require("@civ-clone/base-unit-type-air/Air");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
/** Whether a village gives a unit that moves there anything: to barbarians, and to aircraft, it doesn't. */
const opensVillages = (unit) => !(0, isBarbarian_1.default)(unit.player()) && !(unit instanceof Air_1.default);
exports.opensVillages = opensVillages;
exports.default = exports.opensVillages;
//# sourceMappingURL=opensVillages.js.map