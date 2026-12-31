"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.forgetNation = exports.setNation = exports.isForeign = exports.nationOf = void 0;
const UnitNationality_1 = require("../UnitNationality");
// Of those that are no more: what they last did, such as join a city, can be asked about after they are gone.
const departed = new WeakMap();
/** Whose people `unit` is of: its owner's, unless it was captured from somebody. */
const nationOf = (unit, game) => {
    var _a, _b, _c;
    return (_c = (_b = (_a = game.extension(UnitNationality_1.unitNationalities).getByUnit(unit)) === null || _a === void 0 ? void 0 : _a.nation()) !== null && _b !== void 0 ? _b : departed.get(unit)) !== null && _c !== void 0 ? _c : unit.player();
};
exports.nationOf = nationOf;
/** Whether `unit` serves somebody who isn't of its people. */
const isForeign = (unit, game) => (0, exports.nationOf)(unit, game) !== unit.player();
exports.isForeign = isForeign;
/** Has `unit` be of `nation`'s people from now on. */
const setNation = (unit, nation, game) => {
    const registry = game.extension(UnitNationality_1.unitNationalities), known = registry.getByUnit(unit);
    if (known !== null) {
        registry.unregister(known);
    }
    if (nation !== unit.player()) {
        registry.register(new UnitNationality_1.default(unit, nation));
    }
};
exports.setNation = setNation;
/** As `unit` is destroyed. */
const forgetNation = (unit, game) => {
    const registry = game.extension(UnitNationality_1.unitNationalities), known = registry.getByUnit(unit);
    if (known !== null) {
        departed.set(unit, known.nation());
        registry.unregister(known);
    }
};
exports.forgetNation = forgetNation;
exports.default = exports.nationOf;
//# sourceMappingURL=nationOf.js.map