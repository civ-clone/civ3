"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getsThrough = exports.interceptions = exports.STEALTH_FOUND = exports.FOUND = exports.FLAK_UNITS = void 0;
const Defeated_1 = require("@civ-clone/core-unit/Rules/Defeated");
const Patrolling_1 = require("../Patrolling");
const buildings_1 = require("../../city-improvement/lib/buildings");
const countedEachTurn_1 = require("@civ-clone/base-unit-orders/countedEachTurn");
const rounds_1 = require("../../unit/lib/rounds");
const targets_1 = require("./targets");
const enemies_1 = require("./enemies");
const steps_1 = require("../../unit/lib/steps");
const unitTable_1 = require("../../unit/unitTable");
/** How many units on a tile shoot at an aircraft over it. */
exports.FLAK_UNITS = 4;
/** How likely a fighter, or a city's missiles, are to find an aircraft, and one that is hard to see. */
exports.FOUND = 1 / 2, exports.STEALTH_FOUND = 1 / 20;
/** The fighters that have met an aircraft this turn, which each does once. */
exports.interceptions = (0, countedEachTurn_1.countedEachTurn)('civ3-unit:interceptions');
const isStealthy = (unit) => { var _a, _b, _c; return (_c = (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.abilities) === null || _b === void 0 ? void 0 : _b.includes('stealthAttack')) !== null && _c !== void 0 ? _c : false; };
/**
 * Meets `aircraft` on its way to bomb `tile`: with the fighters near enough on air superiority, then the guns and the
 *  missiles there. Returns whether it gets to drop anything, which one that had to fight for its life doesn't.
 */
const getsThrough = (aircraft, tile, action, game) => {
    const found = isStealthy(aircraft) ? exports.STEALTH_FOUND : exports.FOUND, enemies = game.units.filter((unit) => !unit.destroyed() && (0, enemies_1.default)(aircraft.player(), unit.player(), game)), fighter = enemies.find((unit) => {
        var _a, _b;
        return unit.busy() instanceof Patrolling_1.default &&
            (0, steps_1.default)(unit.tile(), tile) <=
                ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.operationalRange) !== null && _b !== void 0 ? _b : 0) / 2 &&
            exports.interceptions.of(unit, game) === 0;
    });
    if (fighter !== undefined) {
        exports.interceptions.add(fighter, game);
        if (game.rng() < found) {
            const { attackerWon, attackerDamage, defenderDamage } = (0, rounds_1.default)({
                strength: fighter.attack().value(),
                hitPoints: fighter.hitPoints()[0],
            }, {
                strength: aircraft.defence().value(),
                hitPoints: aircraft.hitPoints()[0],
            }, game.rng), [winner, loser, damage] = attackerWon
                ? [fighter, aircraft, attackerDamage]
                : [aircraft, fighter, defenderDamage];
            winner.setDamage(winner.damage() + damage);
            game.rules.process(Defeated_1.default, loser, winner, action);
            return false;
        }
    }
    const guns = enemies
        .filter((unit) => { var _a, _b; return unit.tile() === tile && ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.airDefence) !== null && _b !== void 0 ? _b : 0) > 0; })
        .slice(0, exports.FLAK_UNITS);
    for (const gun of guns) {
        if (game.rng() <
            (0, targets_1.hitChance)((0, unitTable_1.unitEntry)(gun).airDefence / 10, aircraft.defence().value())) {
            game.rules.process(Defeated_1.default, aircraft, gun, action);
            return false;
        }
    }
    const city = game.cities.getByTile(tile);
    if (city === null) {
        return true;
    }
    const missiles = (0, buildings_1.activeBuildings)(city, game).reduce((most, { entry }) => { var _a; return Math.max(most, (_a = entry.airDefence) !== null && _a !== void 0 ? _a : 0); }, 0);
    if (missiles > 0 &&
        game.rng() < found &&
        game.rng() < (0, targets_1.hitChance)(missiles, aircraft.defence().value())) {
        aircraft.destroy(city.player());
        return false;
    }
    return true;
};
exports.getsThrough = getsThrough;
exports.default = exports.getsThrough;
//# sourceMappingURL=airDefence.js.map