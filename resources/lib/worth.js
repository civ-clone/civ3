"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.worthOf = exports.valueTo = void 0;
const buildings_1 = require("../../city-improvement/lib/buildings");
const buildingTable_1 = require("../../city-improvement/buildingTable");
const luxuries_1 = require("../../city-happiness/lib/luxuries");
const network_1 = require("./network");
const resourceTable_1 = require("../resourceTable");
const smallWonderTable_1 = require("../../wonder/smallWonderTable");
const unitTable_1 = require("../../unit/unitTable");
const wonderTable_1 = require("../../wonder/wonderTable");
const needing = [
    ...unitTable_1.unitTable,
    ...buildingTable_1.buildingTable,
    ...wonderTable_1.wonderTable,
    ...smallWonderTable_1.smallWonderTable,
    // What needs it within its own tiles has no use for any it's lent.
].filter((entry) => !('resourcesInRadius' in entry && entry.resourcesInRadius));
/** The cities a source of anything `player` was lent would reach: those joined to the capital. */
const reached = (game, player) => {
    const network = (0, network_1.default)(game), capital = network.capitalOf(player);
    return capital === null ? [] : [...network.groupOf(capital).cities];
};
const has = (game, player, resource) => reached(game, player)
    .slice(0, 1)
    .some((city) => (0, network_1.default)(game).sources(city, resource) > 0);
/**
 * What a source of `resource` could be to `player` at its best, which is what it's lent for: for a luxury, a point for each
 *  citizen it would make happy, and for a strategic resource, one for each city. The same whether or not they have one
 *  already or can use it yet, or they'd have it for next to nothing, to lend their own to somebody else.
 */
const valueTo = (game, player, resource) => {
    var _a;
    const cities = reached(game, player);
    if (((_a = resourceTable_1.resourceTable.find((entry) => entry.resource === resource)) === null || _a === void 0 ? void 0 : _a.kind) !==
        'luxury') {
        return cities.length;
    }
    const more = has(game, player, resource) ? 0 : 1;
    return cities.reduce((faces, city) => faces +
        (0, luxuries_1.facesOf)((0, luxuries_1.luxuriesOf)(city, game).length + more, (0, buildings_1.activeBuildings)(city, game).some(({ entry }) => entry.luxuryTrade)), 0);
};
exports.valueTo = valueTo;
/**
 * What a source of `resource` would do for `player` now: nothing where they have it already, or where it is a strategic
 *  resource and they don't know how to build anything that needs it.
 */
const worthOf = (game, player, resource) => {
    var _a;
    const research = game.playerResearch.getByPlayer(player), isLuxury = ((_a = resourceTable_1.resourceTable.find((entry) => entry.resource === resource)) === null || _a === void 0 ? void 0 : _a.kind) ===
        'luxury';
    return has(game, player, resource) ||
        (!isLuxury &&
            !needing.some(({ advance, resources }) => (resources === null || resources === void 0 ? void 0 : resources.includes(resource)) &&
                (advance === undefined || research.completed(advance))))
        ? 0
        : (0, exports.valueTo)(game, player, resource);
};
exports.worthOf = worthOf;
exports.default = exports.worthOf;
//# sourceMappingURL=worth.js.map