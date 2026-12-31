"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const currentWorld_1 = require("./lib/currentWorld");
const Requirements_1 = require("./Requirements");
const available_1 = require("./Rules/TileImprovement/available");
const PlantedForest_1 = require("./PlantedForest");
const beneath_forest_1 = require("./Rules/Tile/beneath-forest");
const built_1 = require("./Rules/TileImprovement/built");
const created_1 = require("./Rules/Terrain/created");
const distribution_1 = require("./Rules/Terrain/distribution");
const distribution_groups_1 = require("./Rules/Terrain/distribution-groups");
const pillaged_1 = require("./Rules/TileImprovement/pillaged");
const removed_1 = require("./Rules/TileImprovement/removed");
const pick_start_tile_1 = require("./Rules/Player/pick-start-tile");
const start_1 = require("./Rules/Engine/start");
const terrain_changed_1 = require("./Rules/Tile/terrain-changed");
const global_warming_1 = require("./Rules/Turn/global-warming");
const yield_1 = require("./Rules/Tile/yield");
const yield_modifier_1 = require("./Rules/Tile/yield-modifier");
const built_2 = require("./Rules/World/built");
const pick_generator_1 = require("./Rules/WorldGenerator/pick-generator");
const core_game_1 = require("@civ-clone/core-game");
const register = (game) => {
    // Where tile improvements can go, from the entries in `Requirements`: their rules come first, as they always did
    //.
    game.requirements.add((0, available_1.deriveAvailableRules)(game.playerResearch, game.tileImprovements), ...Requirements_1.default);
    game.classes.register(PlantedForest_1.default);
    game.rules.register(...(0, beneath_forest_1.default)(game), ...(0, built_1.default)(game.tileImprovements, game.engine), ...(0, created_1.default)(game.rules, game.availableTerrainFeatures), ...(0, distribution_1.default)(), ...(0, distribution_groups_1.default)(), ...(0, pillaged_1.default)(game.tileImprovements, game.engine), ...(0, removed_1.default)(game.tileImprovements, game.engine), ...(0, pick_start_tile_1.default)(game.engine, game.rng, game.goodyHuts, game.terrainFeatures, game.rules), ...(0, start_1.default)(game.rules, game.engine, game.landMasses), ...(0, terrain_changed_1.default)(game.terrainFeatures, game.players, game.tileImprovements, game.rules), ...(0, yield_1.default)(game.tileImprovements, game.terrainFeatures), ...(0, global_warming_1.default)(game.engine, game.pendingEffects, game.rules, game.tileImprovements, game.turn, 
    // The world a warming changes: there is one, and the land masses are of it.
    () => (0, currentWorld_1.default)(game.landMasses), game.rng, (tile) => game.units.getByTile(tile).length > 0), ...(0, yield_modifier_1.default)(game.tileImprovements, game.playerGovernments), ...(0, pick_generator_1.default)(game.generators, game.rng), ...(0, built_2.default)(game.terrainFeatures, game.rng));
};
exports.register = register;
// The plugin loader imports each package for this side effect. Until it passes
// a `Game` of its own, dropping it would produce a game with silently absent
// rules — no error, just wrong behaviour.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map