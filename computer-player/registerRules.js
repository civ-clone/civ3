"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const Bombardment_1 = require("./Strategies/Bombardment");
const Leaders_1 = require("./Strategies/Leaders");
const bombardment_1 = require("./Rules/Player/bombardment");
const emergency_1 = require("./Rules/Player/emergency");
const patrols_1 = require("./Rules/Player/patrols");
const settling_1 = require("./Rules/Player/settling");
const register = (game) => {
    game.rules.register(...(0, settling_1.default)(game), ...(0, bombardment_1.default)(), ...(0, emergency_1.default)(game), ...(0, patrols_1.default)(game));
    game.strategies.register(new Bombardment_1.default(game), new Leaders_1.default(game));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map