"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const playerRules_1 = require("@civ-clone/base-player/lib/playerRules");
const spawn_1 = require("./Rules/Player/spawn");
const built_1 = require("./Rules/World/built");
const register = (game) => game.rules.register(...(0, playerRules_1.default)('civ3-player', game), ...(0, spawn_1.default)(game), ...(0, built_1.default)(game.civilizations, game.clients, game.engine, game.players, game.playerWorlds, game.rules, game.leaders, game.attributes, game.cityNames, game.traits));
exports.register = register;
// The plugin loader imports each package for this side effect. Until it passes
// a `Game` of its own, dropping it would produce a game with silently absent
// rules — no error, just wrong behaviour.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map