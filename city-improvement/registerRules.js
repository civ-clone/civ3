"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const Requirements_1 = require("./Requirements");
const buildings_1 = require("./lib/buildings");
const buildingTable_1 = require("./buildingTable");
const build_1 = require("./Rules/City/build");
const build_cost_1 = require("./Rules/City/build-cost");
const build_priority_1 = require("./Rules/City/build-priority");
const capitalization_1 = require("./Rules/City/capitalization");
const captured_1 = require("./Rules/City/captured");
const cost_1 = require("./Rules/City/cost");
const created_1 = require("./Rules/City/created");
const destroyed_1 = require("./Rules/City/destroyed");
const created_2 = require("./Rules/CityImprovement/created");
const destroyed_2 = require("./Rules/CityImprovement/destroyed");
const lost_1 = require("./Rules/City/lost");
const meltdown_1 = require("./Rules/City/meltdown");
const pollution_1 = require("./Rules/City/pollution");
const tile_yield_1 = require("./Rules/City/tile-yield");
const yield_modifier_1 = require("./Rules/City/yield-modifier");
const deriveBuildRules_1 = require("../city/lib/deriveBuildRules");
const created_3 = require("./Rules/Unit/created");
/**
 * The rules every building plays by. Those whose effects a Wonder shares (`allBuildings`) are registered here once for
 *  them all; `wonder` adds only what is a Wonder's own.
 */
const register = (game) => {
    game.rules.register((0, build_1.notBuiltRule)(game));
    // Between the rules above and below, so that they run in the order they are read.
    game.requirements.add((0, deriveBuildRules_1.default)(game), ...Requirements_1.buildRequirements);
    game.requirements.add(null, ...Requirements_1.describedRequirements);
    game.rules.register(...(0, build_1.default)(buildingTable_1.buildingTable, game), ...(0, build_cost_1.default)(buildingTable_1.buildingTable, game), ...(0, build_priority_1.default)(game), ...(0, capitalization_1.default)(game), ...(0, captured_1.default)(game.cityImprovements), ...(0, cost_1.default)(buildings_1.allBuildings, game), ...(0, created_1.default)(game.cities, game.cityImprovements, game.rules), ...(0, destroyed_1.default)(game.cityImprovements), ...(0, lost_1.default)(game.cityImprovements, game.engine), ...(0, pollution_1.default)(game), ...(0, meltdown_1.default)(game), ...(0, tile_yield_1.default)(buildings_1.allBuildings, game), ...(0, yield_modifier_1.default)(buildings_1.allBuildings, game), ...(0, created_2.default)(game.cityImprovements, game.engine), ...(0, destroyed_2.default)(game.cityImprovements, game.engine), ...(0, created_3.default)(buildingTable_1.buildingTable, game));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map