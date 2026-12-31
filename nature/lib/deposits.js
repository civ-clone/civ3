"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.depleteDeposits = void 0;
const TileImprovements_1 = require("../../world/TileImprovements");
const resourceTable_1 = require("../../resources/resourceTable");
const colonies_1 = require("../../colonies/lib/colonies");
const isResource_1 = require("@civ-clone/base-terrain-feature/lib/isResource");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const mortal = resourceTable_1.resourceTable.filter(({ runsOutIn }) => runsOutIn !== undefined);
/** Whether somebody uses what is on `tile`: it is in their land or their colony, with a road or a city on it. */
const isUsed = (tile, { cities, tileImprovements }) => ((0, TileOwner_1.holderOf)(tile) !== null || (0, colonies_1.colonyOn)(tile, { tileImprovements }) !== null) &&
    (cities.getByTile(tile) !== null ||
        tileImprovements
            .getByTile(tile)
            .some((improvement) => improvement instanceof TileImprovements_1.Road || improvement instanceof TileImprovements_1.Railroad));
const resourcesOn = (tile, game) => game.terrainFeatures.getByTerrain(tile.terrain()).filter(isResource_1.isResource);
/**
 * Each deposit in use may run out, one time in as many as the table says, and then turns up somewhere else that it could
 *  lie. Returns each that moved, and where to: nowhere, when there is no such tile left.
 */
const depleteDeposits = (world, game) => {
    const moved = [];
    world.entries().forEach((tile) => resourcesOn(tile, game).forEach((deposit) => {
        var _a;
        const entry = mortal.find(({ resource }) => deposit instanceof resource);
        if (entry === undefined ||
            !isUsed(tile, game) ||
            game.rng() >= 1 / entry.runsOutIn) {
            return;
        }
        const sites = world
            .entries()
            .filter((site) => site !== tile &&
            entry.terrains.some((TerrainType) => site.terrain() instanceof TerrainType) &&
            game.cities.getByTile(site) === null &&
            resourcesOn(site, game).length === 0), to = (_a = sites[Math.floor(game.rng() * sites.length)]) !== null && _a !== void 0 ? _a : null;
        game.terrainFeatures.unregister(deposit);
        tile.clearYieldCache(null);
        if (to !== null) {
            game.terrainFeatures.register(new entry.resource(to.terrain()));
            to.clearYieldCache(null);
        }
        moved.push([entry, tile, to]);
    }));
    return moved;
};
exports.depleteDeposits = depleteDeposits;
exports.default = exports.depleteDeposits;
//# sourceMappingURL=deposits.js.map