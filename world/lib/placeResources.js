"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.placeResources = exports.TILES_PER_BONUS = exports.LUXURY_CLUSTER = exports.LUXURIES_PER_CIVILIZATION = exports.BONUS_GRASSLAND_SHARE = void 0;
const resourceTable_1 = require("../../resources/resourceTable");
const Terrains_1 = require("../Terrains");
const TerrainFeatures_1 = require("../TerrainFeatures");
const isResource_1 = require("@civ-clone/base-terrain-feature/lib/isResource");
const worldSize_1 = require("./worldSize");
/** The share of Grassland that makes a shield. The rules file doesn't give one, so this is a guess. */
exports.BONUS_GRASSLAND_SHARE = 0.3;
/** How many of a luxury a world has for each civilization, and how many of them lie together: guesses too. */
exports.LUXURIES_PER_CIVILIZATION = 1, exports.LUXURY_CLUSTER = 3;
/** How many tiles there are for each of a bonus resource's deposits, among those it can lie on: a guess too. */
exports.TILES_PER_BONUS = 32;
/** How close together two resources may lie: never on neighbouring tiles, unless a luxury's own cluster. */
const isClear = (tile, taken, withNeighbours) => !taken.has(tile) &&
    (!withNeighbours ||
        !tile.getNeighbours().some((other) => taken.has(other)));
/**
 * Lays a world's resources and its Grassland's shields: each strategic resource as many times as the rules file has for
 *  the number of civilizations the world's size is meant for, each luxury in clusters, so one part of the world has
 *  more than it needs and another none, and each bonus by how much land there is for it.
 */
const placeResources = (world, terrainFeatureRegistry, randomNumberGenerator) => {
    const taken = new Set(), { civilizations } = (0, worldSize_1.worldSizeOf)(world), tiles = world.entries(), random = (from) => from[Math.floor(randomNumberGenerator() * from.length)], place = (Resource, tile) => {
        taken.add(tile);
        terrainFeatureRegistry.register(new Resource(tile.terrain()));
        tile.clearYieldCache(null);
    };
    // A generator or a scenario may have laid some already.
    tiles.forEach((tile) => {
        if (terrainFeatureRegistry
            .getByTerrain(tile.terrain())
            .some((feature) => (0, isResource_1.isResource)(feature))) {
            taken.add(tile);
        }
    });
    resourceTable_1.resourceTable.forEach(({ resource, kind, perHundredPlayers, terrains }) => {
        const lies = (tile) => terrains.some((TerrainType) => tile.terrain() instanceof TerrainType), sites = tiles.filter(lies), count = kind === 'strategic'
            ? Math.max(1, Math.round((civilizations * (perHundredPlayers !== null && perHundredPlayers !== void 0 ? perHundredPlayers : 100)) / 100))
            : kind === 'luxury'
                ? Math.max(2, Math.round(civilizations * exports.LUXURIES_PER_CIVILIZATION))
                : Math.round(sites.length / exports.TILES_PER_BONUS);
        let left = count;
        // Every world has each strategic resource, even one with no room left where it lies: nobody could build what
        //  needs it. Ours.
        if (kind === 'strategic' &&
            !sites.some((tile) => isClear(tile, taken, false))) {
            const land = tiles.filter((tile) => tile.isLand() && isClear(tile, taken, false));
            if (land.length > 0) {
                place(resource, random(land));
            }
        }
        // Twice over, as a crowded map may have no tile away from every other resource.
        [true, false].forEach((withNeighbours) => {
            let open = sites.filter((tile) => isClear(tile, taken, withNeighbours));
            while (left > 0 && open.length > 0) {
                const site = random(open);
                place(resource, site);
                left--;
                if (kind === 'luxury') {
                    site
                        .getSurroundingArea(2)
                        .entries()
                        .filter((tile) => lies(tile) && isClear(tile, taken, false))
                        .slice(0, Math.min(left, exports.LUXURY_CLUSTER - 1))
                        .forEach((tile) => {
                        place(resource, tile);
                        left--;
                    });
                }
                open = open.filter((tile) => isClear(tile, taken, withNeighbours));
            }
        });
    });
    tiles.forEach((tile) => {
        if (tile.terrain() instanceof Terrains_1.Grassland &&
            !taken.has(tile) &&
            randomNumberGenerator() < exports.BONUS_GRASSLAND_SHARE) {
            terrainFeatureRegistry.register(new TerrainFeatures_1.Shield(tile.terrain()));
            tile.clearYieldCache(null);
        }
    });
};
exports.placeResources = placeResources;
exports.default = exports.placeResources;
//# sourceMappingURL=placeResources.js.map