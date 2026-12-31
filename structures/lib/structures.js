"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasRadar = exports.mayBuild = exports.isAirfieldOf = exports.builderOn = exports.outpostsOf = exports.standsBeside = exports.structureOn = exports.RADAR = exports.RADAR_REACH = exports.outpostSight = exports.structureTable = void 0;
const Advances_1 = require("../../science/Advances");
const Structures_1 = require("../Structures");
const Actions_1 = require("../Actions");
const TileImprovements_1 = require("../../world/TileImprovements");
const Terrains_1 = require("../../world/Terrains");
const Colony_1 = require("../../colonies/Colony");
const Structure_1 = require("../Structure");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
exports.structureTable = [
    {
        structure: Structures_1.Airfield,
        name: 'airfield',
        build: Actions_1.BuildAirfield,
        advance: Advances_1.Flight,
        beside: [TileImprovements_1.Road, TileImprovements_1.Railroad],
        anywhere: true,
    },
    {
        structure: Structures_1.RadarTower,
        name: 'radar-tower',
        build: Actions_1.BuildRadarTower,
        advance: Advances_1.AdvancedFlight,
        beside: [TileImprovements_1.Irrigation, TileImprovements_1.Mine, TileImprovements_1.Road, TileImprovements_1.Railroad],
        anywhere: false,
    },
    {
        structure: Structures_1.Outpost,
        name: 'outpost',
        build: Actions_1.BuildOutpost,
        advance: Advances_1.Masonry,
        beside: [TileImprovements_1.Irrigation, TileImprovements_1.Mine, TileImprovements_1.Road, TileImprovements_1.Railroad],
        anywhere: true,
    },
];
/** How far, in tiles, an Outpost sees, and on higher ground. */
const outpostSight = (tile) => tile.terrain() instanceof Terrains_1.Mountains || tile.terrain() instanceof Terrains_1.Volcano
    ? 4
    : tile.terrain() instanceof Terrains_1.Hills
        ? 3
        : 2;
exports.outpostSight = outpostSight;
/** How far, in tiles, a Radar Tower helps, and how much, in percent. */
exports.RADAR_REACH = 2;
exports.RADAR = 25;
const structureOn = (tile, { tileImprovements }) => {
    var _a;
    return (_a = tileImprovements
        .getByTile(tile)
        .find((improvement) => improvement instanceof Structure_1.default)) !== null && _a !== void 0 ? _a : null;
};
exports.structureOn = structureOn;
/** Whether `Improvement` could be on `tile` with the structure there, if there is one. */
const standsBeside = (tile, Improvement, game) => {
    const structure = (0, exports.structureOn)(tile, game);
    return (structure === null ||
        exports.structureTable.some(({ structure: Type, beside }) => structure instanceof Type && beside.includes(Improvement)));
};
exports.standsBeside = standsBeside;
/** Where `player` has an Outpost. */
const outpostsOf = (player, { tileImprovements }) => tileImprovements
    .filter((improvement) => improvement instanceof Structures_1.Outpost && improvement.player() === player)
    .map((outpost) => outpost.tile());
exports.outpostsOf = outpostsOf;
/** Whose colony or structure is on `tile`, which is theirs even where the land is nobody's. */
const builderOn = (tile, { tileImprovements }) => {
    var _a, _b;
    return (_b = (_a = tileImprovements
        .getByTile(tile)
        .find((improvement) => improvement instanceof Structure_1.default || improvement instanceof Colony_1.default)) === null || _a === void 0 ? void 0 : _a.player()) !== null && _b !== void 0 ? _b : null;
};
exports.builderOn = builderOn;
const isAirfieldOf = (player, tile, game) => {
    const structure = (0, exports.structureOn)(tile, game);
    return structure instanceof Structures_1.Airfield && structure.player() === player;
};
exports.isAirfieldOf = isAirfieldOf;
/** Whether `player` could have what `entry` lists put up on `tile`. */
const mayBuild = ({ advance, anywhere, beside }, player, tile, game) => {
    const holder = (0, TileOwner_1.holderOf)(tile);
    return (tile.isLand() &&
        (holder === player || (anywhere && holder === null)) &&
        game.playerResearch.getByPlayer(player).completed(advance) &&
        game.cities.getByTile(tile) === null &&
        game.tileImprovements
            .getByTile(tile)
            .every((improvement) => beside.some((Improvement) => improvement instanceof Improvement)));
};
exports.mayBuild = mayBuild;
/** Whether one of `player`'s Radar Towers helps on `tile`. */
const hasRadar = (player, tile, game) => tile
    .getSurroundingArea(exports.RADAR_REACH)
    .entries()
    .some((near) => {
    const structure = (0, exports.structureOn)(near, game);
    return structure instanceof Structures_1.RadarTower && structure.player() === player;
});
exports.hasRadar = hasRadar;
//# sourceMappingURL=structures.js.map