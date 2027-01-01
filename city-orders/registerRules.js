"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const CityStrain_1 = require("./CityStrain");
const ClearedForest_1 = require("./ClearedForest");
const captured_1 = require("./Rules/City/captured");
const lost_1 = require("./Rules/City/lost");
const yield_1 = require("./Rules/City/yield");
const production_changed_1 = require("./Rules/City/production-changed");
const action_1 = require("./Rules/Player/action");
const turn_start_1 = require("./Rules/Player/turn-start");
const terrain_changed_1 = require("./Rules/Tile/terrain-changed");
const moved_1 = require("./Rules/Unit/moved");
const register = (game) => {
    game.classes.register(CityStrain_1.default, ClearedForest_1.default);
    game.rules.register(...(0, captured_1.default)(game), ...(0, lost_1.default)(game), ...(0, yield_1.default)(game), ...(0, production_changed_1.default)(game), ...(0, action_1.default)(game), ...(0, turn_start_1.default)(game), ...(0, terrain_changed_1.default)(game), ...(0, moved_1.default)(game));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map