"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.basesFor = exports.canRebase = void 0;
const aircraft_1 = require("./aircraft");
const carrier_1 = require("./carrier");
const Structures_1 = require("../../structures/Structures");
const structures_1 = require("../../structures/lib/structures");
const steps_1 = require("../../unit/lib/steps");
const unitTable_1 = require("../../unit/unitTable");
/** Whether `unit` could be based on `to`, one of its player's cities or Airfields, or a ship with room for it, and reach it. */
const canRebase = (unit, to, game) => {
    var _a, _b, _c;
    return (0, aircraft_1.isAircraft)(unit) &&
        unit.moves().value() >= unit.movement().value() &&
        to !== unit.tile() &&
        (0, steps_1.default)(unit.tile(), to) <=
            aircraft_1.REBASES * ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.operationalRange) !== null && _b !== void 0 ? _b : 0) &&
        (((_c = game.cities.getByTile(to)) === null || _c === void 0 ? void 0 : _c.player()) === unit.player() ||
            ((0, structures_1.isAirfieldOf)(unit.player(), to, game) &&
                // One that somebody else stands on can't be landed at.
                game.units
                    .getByTile(to)
                    .every((other) => other.destroyed() || other.player() === unit.player())) ||
            (0, carrier_1.carrierFor)(unit, to, game) !== null);
};
exports.canRebase = canRebase;
/** Everywhere `unit` could be based from this turn on. */
const basesFor = (unit, game) => (0, aircraft_1.isAircraft)(unit)
    ? [
        ...new Set([
            ...game.cities
                .getByPlayer(unit.player())
                .filter((city) => !city.destroyed())
                .map((city) => city.tile()),
            ...game.tileImprovements
                .filter((improvement) => improvement instanceof Structures_1.Airfield)
                .map((airfield) => airfield.tile()),
            ...game.units
                .getByPlayer(unit.player())
                .filter((other) => !other.destroyed())
                .map((other) => other.tile()),
        ]),
    ].filter((tile) => (0, exports.canRebase)(unit, tile, game))
    : [];
exports.basesFor = basesFor;
//# sourceMappingURL=bases.js.map