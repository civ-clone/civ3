"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const Requirements_1 = require("./Requirements");
const build_1 = require("./Rules/City/build");
const build_cost_1 = require("./Rules/City/build-cost");
const building_complete_1 = require("./Rules/City/building-complete");
const captured_1 = require("./Rules/City/captured");
const deriveBuildRules_1 = require("../city/lib/deriveBuildRules");
const action_1 = require("./Rules/Player/action");
const defeated_1 = require("./Rules/Player/defeated");
const computer_1 = require("./Rules/Spaceship/computer");
const flight_1 = require("./Rules/Spaceship/flight");
const end_1 = require("./Rules/Turn/end");
const register = (game) => {
    game.requirements.add((0, deriveBuildRules_1.default)(game), ...Requirements_1.buildRequirements);
    game.requirements.add(null, ...Requirements_1.describedRequirements);
    game.rules.register(...(0, build_1.default)(game), ...(0, build_cost_1.default)(), ...(0, building_complete_1.default)(game), ...(0, captured_1.default)(game), ...(0, action_1.default)(game), ...(0, defeated_1.default)(game), ...(0, computer_1.default)(), ...(0, flight_1.default)(game), ...(0, end_1.default)(game));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map