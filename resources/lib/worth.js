"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.worthOf = void 0;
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
];
/**
 * What a source of `resource` would do for `player`, who has none: for a luxury, a point for each citizen it would make
 *  happy; for a strategic resource, one for each city that could build with it, if they know how to build anything that
 *  needs it. Nothing where they have it already. The cities are those joined to the capital, as any it was lent would be.
 */
const worthOf = (game, player, resource) => {
    var _a;
    const network = (0, network_1.default)(game), capital = network.capitalOf(player), Resource = resource;
    if (capital === null || network.sources(capital, Resource) > 0) {
        return 0;
    }
    const cities = [...network.groupOf(capital).cities], research = game.playerResearch.getByPlayer(player);
    if (((_a = resourceTable_1.resourceTable.find((entry) => entry.resource === resource)) === null || _a === void 0 ? void 0 : _a.kind) ===
        'luxury') {
        return cities.reduce((faces, city) => faces +
            (0, luxuries_1.facesOf)((0, luxuries_1.luxuriesOf)(city, game).length + 1, (0, buildings_1.activeBuildings)(city, game).some(({ entry }) => entry.luxuryTrade)), 0);
    }
    return needing.some(({ advance, resources }) => (resources === null || resources === void 0 ? void 0 : resources.includes(Resource)) &&
        (advance === undefined || research.completed(advance)))
        ? cities.length
        : 0;
};
exports.worthOf = worthOf;
exports.default = exports.worthOf;
//# sourceMappingURL=worth.js.map