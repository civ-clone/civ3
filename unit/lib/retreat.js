"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.refuge = exports.retreatChance = exports.RETREATS = void 0;
const Units_1 = require("../Units");
const Types_1 = require("../Types");
const CanEnter_1 = require("@civ-clone/core-unit/Rules/CanEnter");
const rank_1 = require("./rank");
const unitTable_1 = require("../unitTable");
/** How often each rank gets away, once it is down to its last hit point. */
exports.RETREATS = [0.34, 0.5, 0.58, 0.66];
// By its kind, but for an army, which is as fast as its members let it be.
const movementOf = (unit) => {
    var _a, _b;
    return unit instanceof Units_1.ArmyUnit
        ? unit.movement().value()
        : (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.movement) !== null && _b !== void 0 ? _b : 1;
};
/** How likely `unit` is to get away from `other`: only a land unit that is fast, from one that is slow,
 *  and never an army. */
const retreatChance = (unit, other, game) => unit instanceof Types_1.Land &&
    !(unit instanceof Units_1.ArmyUnit) &&
    movementOf(unit) > 1 &&
    movementOf(other) <= 1
    ? exports.RETREATS[(0, rank_1.rankOf)(unit, game)]
    : 0;
exports.retreatChance = retreatChance;
/**
 * Where `unit`, attacked from `from`, would go: a tile next to its own that nobody else's units or city are on, as far from
 *  the attacker as there is. `null` where there is none, and for one in a city, which it never leaves.
 */
const refuge = (unit, from, { cities, rules, units }) => {
    const tile = unit.tile(), isOthers = (one) => one !== null && one.player() !== unit.player();
    if (cities.getByTile(tile) !== null) {
        return null;
    }
    const [best] = tile
        .getNeighbours()
        .filter((to) => to !== from &&
        to.isLand() &&
        !isOthers(cities.getByTile(to)) &&
        !units.getByTile(to).some(isOthers) &&
        (0, CanEnter_1.canEnter)(unit, to, tile, rules))
        .sort((a, b) => b.distanceFrom(from) - a.distanceFrom(from));
    return best !== null && best !== void 0 ? best : null;
};
exports.refuge = refuge;
//# sourceMappingURL=retreat.js.map