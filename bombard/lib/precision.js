"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.precisionTargetsOn = exports.isPrecise = void 0;
const targets_1 = require("./targets");
const Advances_1 = require("../../science/Advances");
const enemies_1 = require("./enemies");
const aircraft_1 = require("./aircraft");
const unitTable_1 = require("../../unit/unitTable");
/** Whether `unit` can pick what it bombs: an aircraft made for it, once its player has Smart Weapons. */
const isPrecise = (unit, { playerResearch }) => {
    var _a, _b, _c;
    return (0, aircraft_1.isAircraft)(unit) &&
        ((_c = (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.abilities) === null || _b === void 0 ? void 0 : _b.includes('stealthAttack')) !== null && _c !== void 0 ? _c : false) &&
        playerResearch.getByPlayer(unit.player()).completed(Advances_1.SmartWeapons);
};
exports.isPrecise = isPrecise;
/** What a precision strike on `tile` is aimed at: a city's buildings, and its people only once it has none left. */
const precisionTargetsOn = (unit, tile, game) => {
    const city = game.cities.getByTile(tile);
    return city === null || !(0, enemies_1.default)(unit.player(), city.player(), game)
        ? []
        : (0, targets_1.buildingsAndPeople)(city, game).slice(0, 1);
};
exports.precisionTargetsOn = precisionTargetsOn;
//# sourceMappingURL=precision.js.map