"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.freeShot = exports.freeShots = void 0;
const targets_1 = require("./targets");
const countedEachTurn_1 = require("@civ-clone/base-unit-orders/countedEachTurn");
const aircraft_1 = require("./aircraft");
const sleepAboard_1 = require("@civ-clone/base-unit-orders/sleepAboard");
const unitTable_1 = require("../../unit/unitTable");
/** How often each unit has fired in defence of its tile this turn. */
exports.freeShots = (0, countedEachTurn_1.countedEachTurn)('civ3-unit:free-shots');
/**
 * Before a battle, one of those with guns on `defender`'s tile, besides it, fires on `attacker`: once a turn each, and
 *  never at the last hit point. Returns how many hit points it takes.
 */
const freeShot = (attacker, defender, game) => {
    if (attacker.hitPoints()[0] <= 1) {
        return 0;
    }
    // One that isn't said to fire any shots fires none.
    const strengthOf = (unit) => {
        var _a, _b, _c, _d, _e;
        return ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.bombard) === null || _b === void 0 ? void 0 : _b.rate) === 0
            ? 0
            : (_e = (_d = (_c = (0, unitTable_1.unitEntry)(unit)) === null || _c === void 0 ? void 0 : _c.bombard) === null || _d === void 0 ? void 0 : _d.strength) !== null && _e !== void 0 ? _e : 0;
    }, [gun] = game.units
        .getByTile(defender.tile())
        .filter((unit) => unit !== defender &&
        unit.player() === defender.player() &&
        !(0, aircraft_1.isAircraft)(unit) &&
        // Guns aboard a ship are cargo.
        !(0, sleepAboard_1.isLandUnitAtSea)(unit) &&
        strengthOf(unit) > 0 &&
        exports.freeShots.of(unit, game) === 0)
        .sort((a, b) => strengthOf(b) - strengthOf(a));
    if (gun === undefined) {
        return 0;
    }
    exports.freeShots.add(gun, game);
    return game.rng() <
        (0, targets_1.hitChance)(strengthOf(gun), (0, targets_1.defenceAgainst)(gun, attacker, game))
        ? 1
        : 0;
};
exports.freeShot = freeShot;
exports.default = exports.freeShot;
//# sourceMappingURL=freeShots.js.map