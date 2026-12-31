"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.GOLDEN_AGE_TURNS = void 0;
const core_game_1 = require("@civ-clone/core-game");
const tile_yield_1 = require("./Rules/City/tile-yield");
const wonders_1 = require("./Rules/City/wonders");
const styles_1 = require("@civ-clone/base-golden-age/styles");
const goldenAge_1 = require("@civ-clone/base-golden-age/goldenAge");
const defeated_1 = require("./Rules/Unit/defeated");
/** How many turns a golden age lasts. */
exports.GOLDEN_AGE_TURNS = 20;
const register = (game) => {
    (0, goldenAge_1.registerGoldenAges)(game, { prefix: 'civ3-golden-age' });
    game.rules.register(...(0, styles_1.goldenAgeLength)(exports.GOLDEN_AGE_TURNS, { prefix: 'civ3-golden-age' }), ...(0, tile_yield_1.default)(game), ...(0, wonders_1.default)(game), ...(0, defeated_1.default)(game));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map