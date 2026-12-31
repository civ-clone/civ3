"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const SmokingVolcano_1 = require("./SmokingVolcano");
const end_1 = require("./Rules/Turn/end");
const register = (game) => {
    game.classes.register(SmokingVolcano_1.default);
    game.rules.register(...(0, end_1.default)(game));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map