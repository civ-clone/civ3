"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const WarWeariness_1 = require("./WarWeariness");
const yield_1 = require("./Rules/City/yield");
const points_1 = require("./Rules/Player/points");
const turn_start_1 = require("./Rules/Player/turn-start");
const register = (game) => {
    game.classes.register(WarWeariness_1.default);
    game.rules.register(...(0, yield_1.default)(game), ...(0, points_1.default)(game), ...(0, turn_start_1.default)(game));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map