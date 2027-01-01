"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const lifecycleRules_1 = require("@civ-clone/base-wonder/lib/lifecycleRules");
const core_game_1 = require("@civ-clone/core-game");
const Wonders_1 = require("./Wonders");
const Requirements_1 = require("./Requirements");
const Types_1 = require("../unit/Types");
const Yields_1 = require("../city/Yields");
const buildRules_1 = require("@civ-clone/base-wonder/lib/buildRules");
const build_1 = require("./Rules/City/build");
const SmallWonders_1 = require("./SmallWonders");
const building_complete_1 = require("./Rules/City/building-complete");
const build_cost_1 = require("../city-improvement/Rules/City/build-cost");
const deriveBuildRules_1 = require("../city/lib/deriveBuildRules");
const traits_1 = require("@civ-clone/core-unit/traits");
const research_complete_1 = require("./Rules/Player/research-complete");
const turn_start_1 = require("./Rules/Player/turn-start");
const oneEach_1 = require("@civ-clone/base-wonder/lib/oneEach");
const build_2 = require("../city-improvement/Rules/City/build");
const smallWonderTable_1 = require("./smallWonderTable");
const tourists_1 = require("./Rules/City/tourists");
const yield_1 = require("./Rules/Unit/yield");
const buildPriority_1 = require("@civ-clone/base-wonder/lib/buildPriority");
const wonderTable_1 = require("./wonderTable");
const AREA = 'civ3-wonder', wonders = [...wonderTable_1.wonderTable, ...smallWonderTable_1.smallWonderTable];
/** What is a Wonder's own: what it does as a building does is `city-improvement`'s. */
const register = (game) => {
    game.rules.register((0, buildRules_1.builtOnceRule)(AREA, game.wonders, game.cityImprovements), ...(0, build_1.default)(smallWonderTable_1.smallWonderTable, game), ...(0, build_2.siteRules)(wonders, AREA, game));
    game.requirements.add((0, deriveBuildRules_1.default)(game), ...Requirements_1.buildRequirements);
    game.requirements.add(null, ...Requirements_1.describedRequirements);
    game.rules.register(...(0, build_cost_1.costRules)(wonders, AREA), ...(0, buildPriority_1.wonderPriorityRules)(AREA, {
        Production: Yields_1.Production,
        isShip: (unit) => (0, traits_1.isA)(unit, Types_1.Naval),
        forShips: wonderTable_1.wonderTable
            .filter(({ shipMoves }) => shipMoves !== undefined)
            .map(({ building }) => building),
        neverWanted: [Wonders_1.ManhattanProject],
    }, game.cities, game.cityBuilds, game.playerResearch, game.units, game.requirements), ...(0, lifecycleRules_1.wonderBuiltRules)(game.cityBuilds, game.wonders, game.engine), ...(0, building_complete_1.default)(wonderTable_1.wonderTable, game), ...(0, oneEach_1.oneEachRules)(AREA, SmallWonders_1.SmallWonder, Yields_1.Production, game), ...(0, lifecycleRules_1.wonderDestroyedRules)(game.wonders), ...(0, lifecycleRules_1.dropBuiltWonderRules)(AREA, Yields_1.Production, game.cityBuilds, game.wonders, game.cityImprovements), ...(0, research_complete_1.default)(wonderTable_1.wonderTable, game), ...(0, research_complete_1.sharedAtTurnStart)(wonderTable_1.wonderTable, game), ...(0, tourists_1.default)(wonderTable_1.wonderTable, game), ...(0, turn_start_1.default)(wonders, game), ...(0, yield_1.default)(wonderTable_1.wonderTable, game), ...(0, lifecycleRules_1.wonderObsoleteRules)(game.engine));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map