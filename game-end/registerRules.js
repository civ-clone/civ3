"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const Elections_1 = require("./Elections");
const captured_1 = require("./Rules/City/captured");
const game_over_1 = require("./Rules/GameOver/game-over");
const defeated_1 = require("./Rules/Player/defeated");
const landed_1 = require("./Rules/Spaceship/landed");
const turn_start_1 = require("./Rules/Player/turn-start");
const Vote_1 = require("./Vote");
const end_1 = require("./Rules/Turn/end");
const start_1 = require("./Rules/Turn/start");
const register = (game) => {
    game.classes.register(Elections_1.default);
    game.classes.register(Vote_1.default);
    game.rules.register(...(0, captured_1.default)(game), ...(0, game_over_1.default)(game.clients, game.engine), ...(0, defeated_1.default)(game.clients, game.gameResult, game.rules, game.turn, game.players), ...(0, landed_1.default)(game.gameResult, game.rules, game.turn), ...(0, end_1.default)(game), ...(0, start_1.default)(game.gameResult, game.year, game.engine), ...(0, turn_start_1.default)(game));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map