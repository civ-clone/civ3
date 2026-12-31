"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const homeland_1 = require("./Rules/City/homeland");
const core_game_1 = require("@civ-clone/core-game");
const CityHeritage_1 = require("./CityHeritage");
const Foreigners_1 = require("./Foreigners");
const buildings_1 = require("./Rules/City/buildings");
const changes_1 = require("./Rules/City/changes");
const yield_1 = require("./Rules/City/yield");
const resistance_1 = require("./Rules/City/resistance");
const turn_start_1 = require("./Rules/Player/turn-start");
const start_1 = require("./Rules/Turn/start");
const register = (game) => {
    game.classes.register(CityHeritage_1.default, Foreigners_1.default);
    game.rules.register(...(0, buildings_1.default)(game), ...(0, changes_1.default)(game), ...(0, homeland_1.default)(game), ...(0, yield_1.default)(game), ...(0, resistance_1.default)(game), ...(0, turn_start_1.default)(game), ...(0, start_1.default)(game));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map