"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.withdraw = exports.wayOut = void 0;
const Types_1 = require("../../unit/Types");
const Withdrawal_1 = require("../Withdrawal");
const CanEnter_1 = require("@civ-clone/core-unit/Rules/CanEnter");
const civ1Distance_1 = require("../../world/lib/civ1Distance");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
/** How far off the land somebody may be put: any farther and they are sent home. */
const FARTHEST = 12;
const mayStand = (unit, tile, game) => {
    const holder = (0, TileOwner_1.holderOf)(tile), city = game.cities.getByTile(tile);
    return ((holder === null || holder === unit.player()) &&
        (city === null || city.player() === unit.player()) &&
        (tile.isLand() === unit instanceof Types_1.Land ||
            (city === null || city === void 0 ? void 0 : city.player()) === unit.player()) &&
        game.units
            .getByTile(tile)
            .every((other) => other.player() === unit.player()) &&
        (0, CanEnter_1.canEnter)(unit, tile, unit.tile(), game.rules));
};
/** The nearest tile that is nobody's or its own for `unit`, by land on the same land, or else its nearest city. */
const wayOut = (unit, game) => {
    var _a, _b;
    const from = unit.tile(), land = game.landMasses.getByTile(from), nearest = (items, tileOf) => items.reduce(([best, least], item) => {
        const distance = (0, civ1Distance_1.civ1Distance)(from, tileOf(item));
        return distance < least ? [item, distance] : [best, least];
    }, [null, Infinity])[0];
    for (let radius = 1; radius <= FARTHEST; radius++) {
        const tile = nearest(from
            .getSurroundingArea(radius)
            .entries()
            .filter((tile) => (0, civ1Distance_1.civ1Distance)(from, tile) === radius &&
            (!(unit instanceof Types_1.Land) ||
                game.landMasses.getByTile(tile) === land) &&
            mayStand(unit, tile, game)), (tile) => tile);
        if (tile !== null) {
            return tile;
        }
    }
    return ((_b = (_a = nearest(game.cities
        .getByPlayer(unit.player())
        .filter((city) => !city.destroyed() && (unit instanceof Types_1.Land || city.tile().isCoast())), (city) => city.tile())) === null || _a === void 0 ? void 0 : _a.tile()) !== null && _b !== void 0 ? _b : null);
};
exports.wayOut = wayOut;
/** Puts each of `units` off the land it is on, and returns those there was somewhere for. */
const withdraw = (units, game) => units.filter((unit) => {
    const to = unit.destroyed() ? null : (0, exports.wayOut)(unit, game);
    if (to === null) {
        return false;
    }
    unit.action(new Withdrawal_1.default(unit.tile(), to, unit, game.rules));
    return true;
});
exports.withdraw = withdraw;
//# sourceMappingURL=withdraw.js.map