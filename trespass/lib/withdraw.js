"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.withdraw = exports.wayOut = void 0;
const BarbarianCamp_1 = require("../../barbarians/BarbarianCamp");
const UnitImprovements_1 = require("../../unit/UnitImprovements");
const Types_1 = require("../../unit/Types");
const Withdrawal_1 = require("../Withdrawal");
const CanEnter_1 = require("@civ-clone/core-unit/Rules/CanEnter");
const civ1Distance_1 = require("../../world/lib/civ1Distance");
const turnEnd_1 = require("../../unit/Rules/Player/turnEnd");
const freshWater_1 = require("../../world/lib/freshWater");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
/** How far off the land somebody may be put: any farther and they are sent home. */
const FARTHEST = 12;
/** The fewest tiles of free ground or water together that are worth being sent to: a smaller gap between borders is a trap. */
const ROOM = 30;
const isFree = (unit, tile) => {
    const holder = (0, TileOwner_1.holderOf)(tile);
    return holder === null || holder === unit.player();
};
/**
 * Whether `unit` could go on from `tile` without crossing anybody's land: to land or waters of its own, or to plenty that
 *  is nobody's. `shut` are tiles already found to lead nowhere, and is added to.
 */
const leadsOn = (unit, tile, shut, game) => {
    if (shut.has(tile)) {
        return false;
    }
    const found = new Set([tile]);
    for (const reached of found) {
        if (found.size >= ROOM || (0, TileOwner_1.holderOf)(reached) === unit.player()) {
            return true;
        }
        reached
            .getNeighbours()
            .filter((next) => {
            var _a;
            return isFree(unit, next) &&
                (next.isLand() === unit instanceof Types_1.Land ||
                    ((_a = game.cities.getByTile(next)) === null || _a === void 0 ? void 0 : _a.player()) === unit.player());
        })
            .forEach((next) => found.add(next));
    }
    found.forEach((reached) => shut.add(reached));
    return false;
};
const mayStand = (unit, tile, game) => {
    const city = game.cities.getByTile(tile);
    return (isFree(unit, tile) &&
        (city === null || city.player() === unit.player()) &&
        (tile.isLand() === unit instanceof Types_1.Land ||
            (city === null || city === void 0 ? void 0 : city.player()) === unit.player()) &&
        game.units
            .getByTile(tile)
            .every((other) => other.player() === unit.player()) &&
        // Nobody is sent where they'd drown, whatever their civilization knows of the sea.
        !(0, turnEnd_1.mightSink)(unit, false, tile) &&
        // Nor to open a village or scatter a camp.
        game.goodyHuts.getByTile(tile) === null &&
        !game.tileImprovements
            .getByTile(tile)
            .some((improvement) => improvement instanceof BarbarianCamp_1.default) &&
        (0, CanEnter_1.canEnter)(unit, tile, unit.tile(), game.rules));
};
/** The waters a ship on `from` can sail to without going far, through cities too. */
const watersFrom = (from, game) => {
    const found = new Set([from]);
    for (const tile of found) {
        tile
            .getNeighbours()
            .filter((next) => (0, civ1Distance_1.civ1Distance)(from, next) <= FARTHEST &&
            (next.isWater() || game.cities.getByTile(next) !== null))
            .forEach((next) => found.add(next));
    }
    return found;
};
/** The nearest tile that is nobody's or its own for `unit`, by land on the same land, or else its nearest city. */
const wayOut = (unit, game) => {
    var _a, _b;
    const from = unit.tile(), land = game.landMasses.getByTile(from), shut = new Set(), waters = unit instanceof Types_1.Land ? null : watersFrom(from, game), nearest = (items, tileOf) => items.reduce(([best, least], item) => {
        const distance = (0, civ1Distance_1.civ1Distance)(from, tileOf(item));
        return distance < least ? [item, distance] : [best, least];
    }, [null, Infinity])[0];
    for (let radius = 1; radius <= FARTHEST; radius++) {
        const tile = nearest(from
            .getSurroundingArea(radius)
            .entries()
            .filter((tile) => (0, civ1Distance_1.civ1Distance)(from, tile) === radius &&
            (waters === null
                ? game.landMasses.getByTile(tile) === land
                : waters.has(tile)) &&
            mayStand(unit, tile, game) &&
            leadsOn(unit, tile, shut, game)), (tile) => tile);
        if (tile !== null) {
            return tile;
        }
    }
    return ((_b = (_a = nearest(game.cities.getByPlayer(unit.player()).filter((city) => !city.destroyed() &&
        (unit instanceof Types_1.Land ||
            // A port on the sea, and not on a lake.
            city
                .tile()
                .getNeighbours()
                .some((tile) => tile.isWater() && !(0, freshWater_1.isLake)(tile)))), (city) => city.tile())) === null || _a === void 0 ? void 0 : _a.tile()) !== null && _b !== void 0 ? _b : null);
};
exports.wayOut = wayOut;
/** Puts each of `units` off the land it is on, and returns those there was somewhere for. */
const withdraw = (units, game) => units.filter((unit) => {
    const to = unit.destroyed() ? null : (0, exports.wayOut)(unit, game);
    if (to === null) {
        return false;
    }
    // Not dug in where it is going.
    game.unitImprovements
        .getByUnit(unit)
        .filter((improvement) => improvement instanceof UnitImprovements_1.Fortified)
        .forEach((improvement) => game.unitImprovements.unregister(improvement));
    unit.action(new Withdrawal_1.default(unit.tile(), to, unit, game.rules));
    return true;
});
exports.withdraw = withdraw;
//# sourceMappingURL=withdraw.js.map