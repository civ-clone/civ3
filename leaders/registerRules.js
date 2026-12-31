"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const AgeOfScience_1 = require("./AgeOfScience");
const action_1 = require("./Rules/Unit/action");
const build_1 = require("./Rules/City/build");
const defeated_1 = require("./Rules/Unit/defeated");
const turn_start_1 = require("./Rules/Player/turn-start");
const complete_1 = require("./Rules/Research/complete");
const yield_modifier_1 = require("./Rules/City/yield-modifier");
const register = (game) => {
    game.classes.register(AgeOfScience_1.default);
    game.rules.register(...(0, action_1.default)(game), ...(0, build_1.default)(game), ...(0, defeated_1.default)(game), ...(0, turn_start_1.default)(game), ...(0, complete_1.default)(game), ...(0, yield_modifier_1.default)(game));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map