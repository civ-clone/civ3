"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasCivilizationTrait = void 0;
const civilizationTable_1 = require("../civilizationTable");
/** Whether `player`'s civilization is good at `trait`: never one the rules weren't told of. A player has to have one. */
const hasCivilizationTrait = (player, trait) => {
    var _a, _b, _c;
    return ((_c = (_b = (0, civilizationTable_1.civilizationEntry)((_a = player.civilization()) === null || _a === void 0 ? void 0 : _a.constructor)) === null || _b === void 0 ? void 0 : _b.traits) !== null && _c !== void 0 ? _c : []).includes(trait);
};
exports.hasCivilizationTrait = hasCivilizationTrait;
exports.default = exports.hasCivilizationTrait;
//# sourceMappingURL=hasCivilizationTrait.js.map