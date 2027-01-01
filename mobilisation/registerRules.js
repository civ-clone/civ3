"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const Mobilisation_1 = require("./Mobilisation");
const build_1 = require("./Rules/City/build");
const created_1 = require("./Rules/Interaction/created");
const action_1 = require("./Rules/Player/action");
const defeated_1 = require("./Rules/Player/defeated");
const tile_yield_1 = require("./Rules/City/tile-yield");
const register = (game) => {
    game.classes.register(Mobilisation_1.default);
    game.rules.register(...(0, build_1.default)(game), ...(0, created_1.default)(game), ...(0, action_1.default)(game), ...(0, defeated_1.default)(game), ...(0, tile_yield_1.default)(game));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map