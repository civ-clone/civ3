"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.holdingsOf = void 0;
const lending_1 = require("@civ-clone/base-deal-term-resource/lending");
const ranOut_1 = require("./ranOut");
const resourceTable_1 = require("../resourceTable");
const currentWorld_1 = require("../../world/lib/currentWorld");
const colonies_1 = require("../../colonies/lib/colonies");
const knowsOf_1 = require("./knowsOf");
const network_1 = require("./network");
/**
 * What `player` has of each luxury and strategic resource they know of, in the order the game lists them. Land that changes
 *  hands while a turn goes on may not count either way until the trade network is next worked out (`networkOf`).
 */
const holdingsOf = (player, game) => {
    var _a;
    const network = (0, network_1.default)(game), capital = network.capitalOf(player), gone = (0, ranOut_1.ranOutOf)(player, game), unjoined = new Map();
    (_a = (0, currentWorld_1.default)(game.landMasses)) === null || _a === void 0 ? void 0 : _a.entries().filter((tile) => (0, ranOut_1.keeperOf)(tile, game) === player).forEach((tile) => {
        const here = (0, colonies_1.knownResources)(player, tile, game);
        if (here.length === 0 || network.reaches(player, tile)) {
            return;
        }
        here.forEach(({ resource }) => {
            var _a;
            return unjoined.set(resource, [
                ...((_a = unjoined.get(resource)) !== null && _a !== void 0 ? _a : []),
                { x: tile.x(), y: tile.y() },
            ]);
        });
    });
    return resourceTable_1.resourceTable
        .filter(({ kind, resource }) => kind !== 'bonus' && (0, knowsOf_1.default)(player, resource, game))
        .map(({ kind, resource }) => {
        var _a;
        return ({
            resource: resource.name,
            kind,
            held: capital === null ? 0 : network.sources(capital, resource),
            lent: (0, lending_1.lentBy)(game, player, resource),
            borrowed: (0, lending_1.borrowedBy)(game, player, resource),
            unjoined: (_a = unjoined.get(resource)) !== null && _a !== void 0 ? _a : [],
            ranOut: gone
                .filter((entry) => entry.resource === resource.name)
                .map(({ turn }) => turn),
        });
    });
};
exports.holdingsOf = holdingsOf;
exports.default = exports.holdingsOf;
//# sourceMappingURL=holdings.js.map