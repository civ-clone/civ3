"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const action_1 = require("./Rules/Unit/action");
const bombarded_1 = require("./Rules/Unit/bombarded");
const defenderRank_1 = require("./Rules/Unit/defenderRank");
const reconnoitred_1 = require("./Rules/Unit/reconnoitred");
const canEnter_1 = require("./Rules/Unit/canEnter");
const register = (game) => game.rules.register(...(0, action_1.default)(game), ...(0, bombarded_1.default)(game), ...(0, reconnoitred_1.default)(game), ...(0, canEnter_1.default)(), ...(0, defenderRank_1.default)());
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map