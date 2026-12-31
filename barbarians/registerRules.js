"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const BarbarianCamp_1 = require("./BarbarianCamp");
const Uprising_1 = require("./Uprising");
const build_1 = require("./Rules/City/build");
const captured_1 = require("./Rules/City/captured");
const combat_1 = require("./Rules/Unit/combat");
const barbarians_1 = require("./Rules/GoodyHut/barbarians");
const start_1 = require("./Rules/Turn/start");
const moved_1 = require("./Rules/Unit/moved");
const register = (game) => {
    game.classes.register(BarbarianCamp_1.BarbarianCamp, Uprising_1.Uprising);
    game.rules.register(...(0, build_1.default)(game.playerResearch), ...(0, captured_1.default)(), ...(0, combat_1.default)(game), ...(0, barbarians_1.default)(game), ...(0, start_1.default)(game), ...(0, moved_1.default)(game));
};
exports.register = register;
// The plugin loader imports each package for this side effect, as it does `registerRules` elsewhere.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map