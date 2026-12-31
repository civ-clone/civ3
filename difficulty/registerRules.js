"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const build_cost_1 = require("./Rules/City/build-cost");
const register = (game) => game.rules.register(...(0, build_cost_1.default)(game.difficulty, game.clients));
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map