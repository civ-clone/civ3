"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resourcesNeeded = exports.availableRequirements = void 0;
const TileImprovements_1 = require("./TileImprovements");
const TerrainFeatures_1 = require("./TerrainFeatures");
const Advances_1 = require("../science/Advances");
const Requirement_1 = require("@civ-clone/core-requirement/Requirement");
const Types_1 = require("@civ-clone/core-terrain/Types");
const terrainTable_1 = require("./terrainTable");
// Where Civilization III's tile improvements can be built, and what else they need, as the entries
//  `Rules/TileImprovement/available` makes its rules from. `registerRules` adds them to the
//  game's `requirements`. A tile improvement can be built by any one of its entries.
const tileImprovement = (id, subject, targets, where) => new Requirement_1.Requirement({
    id: `civ3-world:tile-improvement/available/${id}`,
    subject,
    relation: 'requires',
    targets,
    range: 'tile',
    where,
});
const land = (0, terrainTable_1.terrainsWhere)(({ terrain }) => Object.prototype.isPrototypeOf.call(Types_1.Land, terrain)), withRoads = (0, terrainTable_1.terrainsWhere)(({ road }) => road > 0);
/** The entries `Rules/TileImprovement/available`'s deriver makes rules from. */
exports.availableRequirements = [
    tileImprovement('Irrigation', TileImprovements_1.Irrigation, [], (0, terrainTable_1.terrainsWhere)(({ irrigation }) => irrigation > 0)),
    tileImprovement('Mine', TileImprovements_1.Mine, [], (0, terrainTable_1.terrainsWhere)(({ mine }) => mine > 0)),
    tileImprovement('Road', TileImprovements_1.Road, [], withRoads),
    tileImprovement('Railroad', TileImprovements_1.Railroad, [Advances_1.SteamPower, TileImprovements_1.Road], withRoads),
    tileImprovement('Fortress', TileImprovements_1.Fortress, [Advances_1.Construction], land),
    tileImprovement('Barricade', TileImprovements_1.Barricade, [Advances_1.Construction, TileImprovements_1.Fortress], land),
];
/** The resources a player must be joined to before its workers can lay each tile improvement. */
exports.resourcesNeeded = [
    [TileImprovements_1.Railroad, [TerrainFeatures_1.Iron, TerrainFeatures_1.Coal]],
];
exports.default = exports.availableRequirements;
//# sourceMappingURL=Requirements.js.map