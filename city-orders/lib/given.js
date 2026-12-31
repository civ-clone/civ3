"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.disbandProduction = exports.giveShields = exports.takesShields = exports.FOREST_SHIELDS = exports.DISBAND_SHARE = void 0;
const Yields_1 = require("../../world/Yields");
const SmallWonders_1 = require("../../wonder/SmallWonders");
const Wonder_1 = require("@civ-clone/core-wonder/Wonder");
const unitTable_1 = require("../../unit/unitTable");
/** The share of a unit's cost that disbanding it in a city gives, and what a forest does. */
exports.DISBAND_SHARE = 1 / 4;
exports.FOREST_SHIELDS = 10;
/** Whether `city` can use shields it didn't make: nothing goes towards a Wonder of either kind. */
const takesShields = (city, { cityBuilds }) => {
    var _a;
    const Item = (_a = cityBuilds.getByCity(city).building()) === null || _a === void 0 ? void 0 : _a.item();
    return (Item !== undefined &&
        ![Wonder_1.default, SmallWonders_1.SmallWonder].some((Type) => Object.prototype.isPrototypeOf.call(Type, Item)));
};
exports.takesShields = takesShields;
/** Adds `shields` to what `city` builds, but no more than it still needs. */
const giveShields = (city, shields, source, game) => {
    const cityBuild = game.cityBuilds.getByCity(city), given = Math.min(shields, cityBuild.remaining());
    if (given > 0) {
        cityBuild.add(new Yields_1.Production(given, source));
    }
};
exports.giveShields = giveShields;
/** What disbanding `unit` where it stands gives its owner's city there, or `null` for nothing. */
const disbandProduction = (unit, game) => {
    var _a, _b;
    const city = game.cities.getByTile(unit.tile()), shields = Math.floor(((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.cost) !== null && _b !== void 0 ? _b : 0) * exports.DISBAND_SHARE);
    return city !== null &&
        city.player() === unit.player() &&
        shields > 0 &&
        (0, exports.takesShields)(city, game)
        ? shields
        : null;
};
exports.disbandProduction = disbandProduction;
//# sourceMappingURL=given.js.map