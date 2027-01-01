"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.newCapital = exports.centrality = exports.NEIGHBOURS_WITHIN = exports.OWN_CITIZEN = void 0;
const NonCombatant_1 = require("@civ-clone/base-unit-trait-non-combatant/NonCombatant");
const Foreigners_1 = require("../../culture/Foreigners");
const size_1 = require("../../city/lib/size");
/** What each citizen of its owner's own nationality counts for, where a foreign one counts for 1. */
exports.OWN_CITIZEN = 3;
/** How near another of the player's cities is, in tiles along either axis, to count. */
exports.NEIGHBOURS_WITHIN = 8;
/**
 * How much of a centre `city` is for its player: 3 for each citizen of its own nationality and 1 for each other, 1 for each
 *  of its military units, and 1, 2 or 3 for each other town, city or metropolis of theirs near by. CivFanatics' "Free
 *  Palace Jump" worked it out from tests of a capital razed or abandoned; one taken is thought to go by the same.
 */
const centrality = (city, game) => {
    const player = city.player(), sizeOf = (other) => game.cityGrowth.getByCity(other).size(), foreign = game
        .extension(Foreigners_1.foreigners)
        .getByCity(city)
        .filter((left) => left.player() !== player)
        .reduce((total, left) => total + left.citizens(), 0), own = Math.max(0, sizeOf(city) - foreign), near = new Set(city.tile().getSurroundingArea(exports.NEIGHBOURS_WITHIN).entries());
    return (own * exports.OWN_CITIZEN +
        Math.min(foreign, sizeOf(city)) +
        game.units
            .getByTile(city.tile())
            .filter((unit) => unit.player() === player &&
            !unit.destroyed() &&
            !unit.hasTrait(NonCombatant_1.default)).length +
        game.cities
            .getByPlayer(player)
            .filter((other) => other !== city && !other.destroyed() && near.has(other.tile()))
            .reduce((total, other) => total + (0, size_1.sizeClass)(sizeOf(other)) + 1, 0));
};
exports.centrality = centrality;
/** The city `player`'s Palace goes to once `lost`, their capital, is gone: the one that is most of a centre, and the oldest of any as good. */
const newCapital = (player, game, lost = null) => {
    var _a, _b;
    return (_b = (_a = game.cities
        .getByPlayer(player)
        .filter((city) => city !== lost && !city.destroyed())
        .map((city) => [city, (0, exports.centrality)(city, game)])
        .reduce((best, next) => (best === null || next[1] > best[1] ? next : best), null)) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : null;
};
exports.newCapital = newCapital;
//# sourceMappingURL=newCapital.js.map