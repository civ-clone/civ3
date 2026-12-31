"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.canLeave = exports.isGuarded = exports.isGuard = void 0;
const Types_1 = require("../../unit/Types");
const Units_1 = require("../../unit/Units");
const governmentOf_1 = require("../../government/lib/governmentOf");
const enemies_1 = require("../../bombard/lib/enemies");
const unitTable_1 = require("../../unit/unitTable");
/** How many guards a city always keeps, however small. */
const FEWEST_GUARDS = 2;
/** How near an enemy that can attack is, in tiles, for a city to keep everybody in it. */
const THREATENED_FROM = 3;
/** Whether `unit` is one to hold a tile with: on land, and no better at attacking than at that. */
const isGuard = (unit) => {
    const entry = (0, unitTable_1.unitEntry)(unit);
    return (unit instanceof Types_1.Land &&
        !(unit instanceof Units_1.ArmyUnit) &&
        entry !== null &&
        entry.defence > 0 &&
        entry.defence >= entry.attack);
};
exports.isGuard = isGuard;
/** Whether `player` has a guard on `tile`, other than `but`. */
const isGuarded = (tile, player, { units }, but = null) => units
    .getByTile(tile)
    .some((unit) => unit !== but &&
    !unit.destroyed() &&
    unit.player() === player &&
    (0, exports.isGuard)(unit));
exports.isGuarded = isGuarded;
/**
 * Whether `unit` can leave `city`: nobody near is about to attack it, and enough guards stay. They are as many as the shared
 *  computer player keeps, one and another for each four citizens, and all that martial law has a use for, or it would only
 *  send for them to come back.
 */
const canLeave = (unit, city, game) => game.units
    .getByTile(city.tile())
    .filter((other) => other !== unit && !other.destroyed() && (0, exports.isGuard)(other))
    .length >=
    Math.max(FEWEST_GUARDS, Math.floor(game.cityGrowth.getByCity(city).size() / 4) + 1, (0, governmentOf_1.default)(city.player(), game).militaryPolice) &&
    !city
        .tile()
        .getSurroundingArea(THREATENED_FROM)
        .entries()
        .some((tile) => game.units
        .getByTile(tile)
        .some((other) => !other.destroyed() &&
        other.attack().value() > 0 &&
        (0, enemies_1.default)(unit.player(), other.player(), game)));
exports.canLeave = canLeave;
//# sourceMappingURL=garrison.js.map