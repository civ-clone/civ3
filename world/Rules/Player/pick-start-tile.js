"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.pickStartTile = exports.pickSite = exports.minimumBuildableTiles = void 0;
const Engine_1 = require("@civ-clone/core-engine/Engine");
const GoodyHutRegistry_1 = require("@civ-clone/core-goody-hut/GoodyHutRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const TerrainFeatureRegistry_1 = require("@civ-clone/core-terrain-feature/TerrainFeatureRegistry");
const civilizationTable_1 = require("../../../civilization/civilizationTable");
const hasCivilizationTrait_1 = require("../../../civilization/lib/hasCivilizationTrait");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const PickStartTile_1 = require("@civ-clone/core-world-generator/Rules/PickStartTile");
const worldSize_1 = require("../../lib/worldSize");
const freshWater_1 = require("../../lib/freshWater");
const civ1Distance_1 = require("../../lib/civ1Distance");
const siteValue_1 = require("../../lib/siteValue");
const StartTileAllowed_1 = require("@civ-clone/core-world-generator/Rules/StartTileAllowed");
const core_random_1 = require("@civ-clone/core-random");
exports.minimumBuildableTiles = 32;
/** Whether `tile` is next to the sea, and not only a lake. */
const isBySea = (tile) => tile
    .getNeighbours()
    .some((neighbour) => neighbour.isWater() && !(0, freshWater_1.isLake)(neighbour));
const isStartTerrain = (tile) => siteValue_1.startTerrains.some((TerrainType) => tile.terrain() instanceof TerrainType);
const pickSite = ({ width, height, landMasses, away, goodyHutRegistry, terrainFeatureRegistry, randomNumberGenerator, room: roomAsked = exports.minimumBuildableTiles, distance = 10, excludes = () => false, bySea = false, near = [], ruleRegistry = RuleRegistry_1.instance, }) => {
    var _a;
    const xMargin = Math.floor((width * 8) / 80), yMargin = Math.floor((height * 8) / 50), huts = new Set(goodyHutRegistry.entries().map((goodyHut) => goodyHut.tile())), xRoomMargin = Math.min(2, Math.floor((width * 2) / 80)), yRoomMargin = Math.min(2, Math.floor((height * 2) / 50)), room = new Map(landMasses.map((landMass) => [
        landMass,
        landMass
            .tiles()
            .filter((tile) => isStartTerrain(tile) &&
            tile.x() >= xRoomMargin &&
            tile.x() < width - xRoomMargin &&
            tile.y() >= yRoomMargin &&
            tile.y() < height - yRoomMargin).length,
    ])), land = landMasses
        .flatMap((landMass) => landMass.tiles().map((tile) => [tile, landMass]))
        .filter(([tile, landMass]) => tile.isLand() &&
        tile.x() >= xMargin &&
        tile.x() < width - xMargin &&
        tile.y() >= yMargin &&
        tile.y() < height - yMargin &&
        !huts.has(tile) &&
        !away.includes(tile) &&
        !excludes(tile, landMass) &&
        (0, StartTileAllowed_1.startTileAllowed)(tile, ruleRegistry)), values = new Map(land.map(([tile]) => [
        tile,
        (0, siteValue_1.default)(tile, terrainFeatureRegistry),
    ])), toNearest = (tile, others) => others.reduce((nearest, other) => Math.min(nearest, (0, civ1Distance_1.default)(tile, other)), Infinity), nearest = new Map(land.map(([tile]) => [tile, toNearest(tile, away)])), 
    // One of `sites`, by chance: of the nearest quarter of them to `near`, if there's anywhere to be near.
    oneOf = (sites) => {
        const nearby = near.length === 0
            ? sites
            : sites
                .map((tile) => [tile, toNearest(tile, near)])
                .sort(([, a], [, b]) => a - b)
                .slice(0, Math.ceil(sites.length / 4))
                .map(([tile]) => tile);
        return nearby[Math.floor(nearby.length * randomNumberGenerator())];
    }, search = (sites, keepAway) => {
        for (let tries = 0; tries <= 2000; tries += 32) {
            const minimumValue = 12 - Math.floor(tries / 32), minimumDistance = keepAway
                ? distance
                : distance - Math.floor((tries * distance) / 2000), minimumRoom = roomAsked - Math.floor(tries / 64), candidates = sites
                .filter(([tile, landMass]) => {
                var _a;
                return ((_a = room.get(landMass)) !== null && _a !== void 0 ? _a : 0) >= minimumRoom &&
                    values.get(tile) >= minimumValue &&
                    nearest.get(tile) >= minimumDistance;
            })
                .map(([tile]) => tile);
            if (candidates.length > 0) {
                const coastal = bySea ? candidates.filter(isBySea) : [];
                return oneOf(coastal.length > 0 ? coastal : candidates);
            }
        }
        return undefined;
    };
    return ((_a = (bySea
        ? search(land.filter(([tile]) => isBySea(tile)), true)
        : undefined)) !== null && _a !== void 0 ? _a : search(land, false));
};
exports.pickSite = pickSite;
/**
 * Where the next civilization starts (`pickSite`): at least the world size's distance from every start square already used, on a continent
 * with 32 Grassland, Plains or River squares. `undefined` when no square passes even the last step: no land away from
 * the edges, with no hut and no start on it, on a continent with any Grassland, Plains or River. `wishes` are what the
 * civilization's own start asks for: the sea, for one good at sailing, and its own culture's others close by.
 */
const pickStartTile = (world, usedStartSquares, goodyHutRegistry, terrainFeatureRegistry, randomNumberGenerator, ruleRegistry = RuleRegistry_1.instance, wishes = {}) => (0, exports.pickSite)({
    width: world.width(),
    height: world.height(),
    landMasses: world.landMasses(),
    away: usedStartSquares,
    distance: (0, worldSize_1.worldSizeOf)(world).startDistance,
    goodyHutRegistry,
    terrainFeatureRegistry,
    randomNumberGenerator,
    ruleRegistry,
    ...wishes,
});
exports.pickStartTile = pickStartTile;
// Where each civilization has been put so far, on each world.
const placed = new WeakMap();
const cultureGroupOf = (player) => {
    var _a, _b;
    return (_b = (0, civilizationTable_1.civilizationEntry)((_a = player.civilization()) === null || _a === void 0 ? void 0 : _a.constructor)) === null || _b === void 0 ? void 0 : _b.cultureGroup;
};
// The worlds start squares have been looked for on: the client shows that it's happening (`world:generate-start-tiles`)
//  once per world.
const announced = new WeakSet();
const getRules = (engine = Engine_1.instance, randomNumberGenerator = core_random_1.instance, goodyHutRegistry = GoodyHutRegistry_1.instance, terrainFeatureRegistry = TerrainFeatureRegistry_1.instance, ruleRegistry = RuleRegistry_1.instance) => [
    new PickStartTile_1.default(new Effect_1.default((world, player, usedStartSquares) => {
        var _a;
        if (!announced.has(world)) {
            announced.add(world);
            engine.emit('world:generate-start-tiles');
        }
        const starts = (_a = placed.get(world)) !== null && _a !== void 0 ? _a : new Map(), group = cultureGroupOf(player), start = (0, exports.pickStartTile)(world, usedStartSquares, goodyHutRegistry, terrainFeatureRegistry, randomNumberGenerator, ruleRegistry, {
            bySea: (0, hasCivilizationTrait_1.default)(player, 'seafaring'),
            near: [...starts]
                .filter(([other]) => other !== player &&
                group !== undefined &&
                cultureGroupOf(other) === group)
                .map(([, tile]) => tile),
        });
        if (start !== undefined) {
            placed.set(world, starts.set(player, start));
        }
        // core-world-generator's rule is typed for a `Tile`. With none, the game's `seatPlayers` stops with "Not enough
        //  `startingSquare`s", as it did when the old picker found none.
        return start;
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=pick-start-tile.js.map