"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.canLeave = exports.isAboard = exports.isGuarded = exports.isGuard = void 0;
const Types_1 = require("../../unit/Types");
const Units_1 = require("../../unit/Units");
const Stowed_1 = require("@civ-clone/base-unit-action-embark/Busy/Stowed");
const governmentOf_1 = require("../../government/lib/governmentOf");
const enemies_1 = require("../../bombard/lib/enemies");
const resisting_1 = require("../../culture/lib/resisting");
const unitTable_1 = require("../../unit/unitTable");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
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
/** Whether `unit` is aboard a ship, and so goes when it does. */
const isAboard = (unit) => unit.busy() instanceof Stowed_1.default;
exports.isAboard = isAboard;
/**
 * Whether `unit` can leave `city`: nobody its player knows of near is about to attack it, nobody in it resists, and enough guards stay. They are as many as the shared
 *  computer player keeps, one and another for each four citizens, and all that martial law has a use for, or it would only
 *  send for them to come back.
 */
const canLeave = (unit, city, game) => (0, resisting_1.default)(city, game) === 0 &&
    game.units
        .getByTile(city.tile())
        .filter((other) => other !== unit &&
        !other.destroyed() &&
        (0, exports.isGuard)(other) &&
        !(0, exports.isAboard)(other)).length >=
        Math.max(FEWEST_GUARDS, Math.floor(game.cityGrowth.getByCity(city).size() / 4) + 1, (0, governmentOf_1.default)(city.player(), game).militaryPolice) &&
    !city
        .tile()
        .getSurroundingArea(THREATENED_FROM)
        .entries()
        .some((tile) => game.units
        .getByTile(tile)
        .some((other) => !other.destroyed() &&
        other.attack().value() > 0 &&
        (0, enemies_1.default)(unit.player(), other.player(), game) &&
        (0, seen_1.isSeenBy)(other, unit.player(), game.rules)));
exports.canLeave = canLeave;
//# sourceMappingURL=garrison.js.map