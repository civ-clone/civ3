"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const ToldToLeave_1 = require("./Records/ToldToLeave");
const may_enter_land_1 = require("./Rules/Unit/may-enter-land");
const action_1 = require("./Rules/Player/action");
const turn_start_1 = require("./Rules/Player/turn-start");
const register = (game) => {
    game.classes.register(ToldToLeave_1.default);
    game.rules.register(...(0, may_enter_land_1.default)(game), ...(0, action_1.default)(game), ...(0, turn_start_1.default)(game));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map