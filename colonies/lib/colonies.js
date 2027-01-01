"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.maySettle = exports.knownResources = exports.worthAColony = exports.colonyOn = void 0;
const Colony_1 = require("../Colony");
const structures_1 = require("../../structures/lib/structures");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const knowsOf_1 = require("../../resources/lib/knowsOf");
const resourceTable_1 = require("../../resources/resourceTable");
/** The colony on `tile`, whoever has it. */
const colonyOn = (tile, { tileImprovements }) => {
    var _a;
    return (_a = tileImprovements
        .getByTile(tile)
        .find((improvement) => improvement instanceof Colony_1.default)) !== null && _a !== void 0 ? _a : null;
};
exports.colonyOn = colonyOn;
/** What there is on `tile` for a colony to work: a luxury or a strategic resource, whether or not anybody knows of it. */
const colonyResources = (tile, { terrainFeatures }) => terrainFeatures
    .getByTerrain(tile.terrain())
    .map(resourceTable_1.resourceEntry)
    .filter((entry) => entry !== null && entry.kind !== 'bonus');
const worthAColony = (tile, game) => colonyResources(tile, game).length > 0;
exports.worthAColony = worthAColony;
/** Those of them `player` knows of. */
const knownResources = (player, tile, game) => colonyResources(tile, game).filter(({ resource }) => (0, knowsOf_1.default)(player, resource, game));
exports.knownResources = knownResources;
/** Whether `player` could have a colony on `tile`: a luxury or a strategic resource they know of, in nobody's land. */
const maySettle = (player, tile, game) => tile.isLand() &&
    (0, TileOwner_1.holderOf)(tile) === null &&
    game.cities.getByTile(tile) === null &&
    (0, structures_1.builderOn)(tile, game) === null &&
    (0, exports.knownResources)(player, tile, game).length > 0;
exports.maySettle = maySettle;
//# sourceMappingURL=colonies.js.map