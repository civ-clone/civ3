"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const core_game_1 = require("@civ-clone/core-game");
const Paradropped_1 = require("@civ-clone/base-unit-action-paradrop/UnitImprovements/Paradropped");
const action_1 = require("./Rules/Unit/action");
const airliftRules_1 = require("@civ-clone/base-unit-action-airlift/lib/airliftRules");
const moved_1 = require("./Rules/Unit/moved");
const paradropRules_1 = require("@civ-clone/base-unit-action-paradrop/lib/paradropRules");
const register = (game) => {
    game.classes.register(Paradropped_1.default);
    game.rules.register(...(0, action_1.default)(game), ...(0, moved_1.default)(game), ...(0, airliftRules_1.default)('civ3-airborne', {
        pendingEffectRegistry: game.pendingEffects,
    }), ...(0, paradropRules_1.default)('civ3-airborne', {
        unitImprovementRegistry: game.unitImprovements,
    }));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map