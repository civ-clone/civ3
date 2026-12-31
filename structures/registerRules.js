"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const Structures_1 = require("./Structures");
const core_game_1 = require("@civ-clone/core-game");
const action_1 = require("./Rules/Unit/action");
const putUp_1 = require("./Rules/Structure/putUp");
const lost_1 = require("./Rules/TileImprovement/lost");
const moved_1 = require("./Rules/Unit/moved");
const end_1 = require("./Rules/Turn/end");
const register = (game) => {
    game.classes.register(Structures_1.Airfield, Structures_1.Outpost, Structures_1.RadarTower);
    game.rules.register(...(0, action_1.default)(game), ...(0, putUp_1.default)(game), ...(0, lost_1.default)(game), ...(0, moved_1.default)(game), ...(0, end_1.default)(game));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map