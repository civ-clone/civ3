"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const captured_1 = require("./Rules/City/captured");
const celebrate_leader_1 = require("./Rules/City/celebrate-leader");
const civil_disorder_1 = require("./Rules/City/civil-disorder");
const cost_1 = require("./Rules/City/cost");
const destroyed_1 = require("./Rules/City/destroyed");
const yield_1 = require("./Rules/City/yield");
const action_1 = require("./Rules/Player/action");
const turn_start_1 = require("./Rules/Player/turn-start");
const register = (game) => game.rules.register(...(0, celebrate_leader_1.default)(game), ...(0, yield_1.default)(game), ...(0, civil_disorder_1.default)(game), ...(0, cost_1.default)(game), ...(0, captured_1.default)(game), ...(0, destroyed_1.default)(game.pendingEffects), ...(0, action_1.default)(game.cities, game.pendingEffects), ...(0, turn_start_1.default)(game));
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map