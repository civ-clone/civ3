"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.UPGRADES_A_TURN = void 0;
const core_game_1 = require("@civ-clone/core-game");
const Bombardment_1 = require("./Strategies/Bombardment");
const Leaders_1 = require("./Strategies/Leaders");
const bombardment_1 = require("./Rules/Player/bombardment");
const emergency_1 = require("./Rules/Player/emergency");
const growth_1 = require("./Rules/Player/growth");
const patrols_1 = require("./Rules/Player/patrols");
const rearrange_1 = require("./Rules/Player/rearrange");
const NuclearWeapons_1 = require("./Strategies/NuclearWeapons");
const UpgradeUnits_1 = require("@civ-clone/base-unit-action-upgrade/Strategies/UpgradeUnits");
const growth_2 = require("./Rules/Player/growth");
const settling_1 = require("./Rules/Player/settling");
/** The most units a computer player pays to upgrade in a turn. */
exports.UPGRADES_A_TURN = 3;
const register = (game) => {
    game.rules.register(...(0, settling_1.default)(game), ...(0, bombardment_1.default)(), ...(0, emergency_1.default)(game), ...(0, growth_1.default)(game), ...(0, patrols_1.default)(game), ...(0, rearrange_1.default)(game));
    game.strategies.register(new Bombardment_1.default(game), new Leaders_1.default(game), new NuclearWeapons_1.default(game), new UpgradeUnits_1.default(game.rules, game.cities, game.units, game.playerTreasuries, {
        reserve: (cities) => growth_2.RESERVE + growth_2.RESERVE_PER_CITY * cities,
        aTurn: exports.UPGRADES_A_TURN,
    }));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map