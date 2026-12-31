"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const ScoreHistory_1 = require("./ScoreHistory");
const score_1 = require("./Rules/Player/score");
const register = (game) => {
    game.classes.register(ScoreHistory_1.default);
    game.rules.register(...(0, score_1.default)(game));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map