"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const Colony_1 = require("./Colony");
const action_1 = require("./Rules/Unit/action");
const end_1 = require("./Rules/Turn/end");
const register = (game) => {
    game.classes.register(Colony_1.default);
    game.rules.register(...(0, action_1.default)(game), ...(0, end_1.default)(game));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map