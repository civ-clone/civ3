"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.canJump = exports.helicopterFor = exports.isOnFoot = exports.ownRange = exports.hasAirport = exports.lifts = void 0;
const CityImprovements_1 = require("../../city-improvement/CityImprovements");
const Units_1 = require("../../unit/Units");
const Types_1 = require("../../unit/Types");
const buildings_1 = require("../../city-improvement/lib/buildings");
const countedEachTurn_1 = require("@civ-clone/base-unit-orders/countedEachTurn");
const unitTable_1 = require("../../unit/unitTable");
/** How many units each Helicopter has flown out this turn. */
exports.lifts = (0, countedEachTurn_1.countedEachTurn)('civ3-unit:lifts');
/** Whether `city` can send a unit by air, or be sent one. */
const hasAirport = (city, game) => (0, buildings_1.activeBuildings)(city, game).some(({ entry }) => entry.building === CityImprovements_1.Airport);
exports.hasAirport = hasAirport;
/** How far, in tiles, `unit` itself drops: 0 for one that isn't a paratrooper. */
const ownRange = (unit) => { var _a, _b; return unit instanceof Types_1.Land ? (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.operationalRange) !== null && _b !== void 0 ? _b : 0 : 0; };
exports.ownRange = ownRange;
/** Whether `unit` goes on foot, as only those do that a Helicopter takes. */
const isOnFoot = (unit) => {
    var _a;
    const entry = (0, unitTable_1.unitEntry)(unit);
    return (unit instanceof Types_1.Land &&
        !(unit instanceof Units_1.ArmyUnit) &&
        entry !== null &&
        entry.movement === 1 &&
        !((_a = entry.abilities) === null || _a === void 0 ? void 0 : _a.includes('wheeled')));
};
exports.isOnFoot = isOnFoot;
/** The Helicopter where `unit` is that could fly it out to a tile `distance` away, or `null`. */
const helicopterFor = (unit, from, distance, game) => {
    var _a;
    return (0, exports.isOnFoot)(unit)
        ? (_a = game.units.getByTile(from).find((other) => {
            var _a, _b;
            const entry = (0, unitTable_1.unitEntry)(other);
            return (other instanceof Units_1.Helicopter &&
                other.player() === unit.player() &&
                !other.destroyed() &&
                // One that has just been flown to its base has no moves left.
                other.moves().value() > 0 &&
                distance <= ((_a = entry === null || entry === void 0 ? void 0 : entry.operationalRange) !== null && _a !== void 0 ? _a : 0) &&
                exports.lifts.of(other, game) < ((_b = entry === null || entry === void 0 ? void 0 : entry.carries) !== null && _b !== void 0 ? _b : 0));
        })) !== null && _a !== void 0 ? _a : null
        : null;
};
exports.helicopterFor = helicopterFor;
/** Whether `unit` can jump by itself from the city it is in to a tile `distance` away. */
const canJump = (unit, from, distance, game) => {
    const city = game.cities.getByTile(from);
    return (distance <= (0, exports.ownRange)(unit) &&
        city !== null &&
        city.player() === unit.player() &&
        (0, exports.hasAirport)(city, game));
};
exports.canJump = canJump;
//# sourceMappingURL=drops.js.map