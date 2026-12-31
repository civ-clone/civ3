"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
require("@civ-clone/base-deal-term-resource/registerRules");
const core_game_1 = require("@civ-clone/core-game");
const lending_1 = require("./lib/lending");
const lendingRules_1 = require("@civ-clone/base-deal-term-resource/lendingRules");
const register = (game) => {
    game.rules.register(...(0, lendingRules_1.lendingRules)('civ3-resources', (0, lending_1.default)(game)));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map