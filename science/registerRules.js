"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const action_1 = require("./Rules/Player/action");
const added_1 = require("./Rules/Player/added");
const complete_1 = require("./Rules/Research/complete");
const cost_1 = require("./Rules/Research/cost");
const process_yield_1 = require("./Rules/City/process-yield");
const requirements_1 = require("./Rules/Research/requirements");
const Requirements_1 = require("./Requirements");
const ResearchTime_1 = require("./ResearchTime");
const started_1 = require("./Rules/Research/started");
const free_advances_1 = require("./Rules/Research/free-advances");
const freeAdvance_1 = require("./lib/freeAdvance");
const freeAdvanceRules_1 = require("@civ-clone/base-science-free-advance/freeAdvanceRules");
const time_1 = require("./Rules/Research/time");
const turn_start_1 = require("./Rules/Player/turn-start");
const core_game_1 = require("@civ-clone/core-game");
const register = (game) => {
    game.classes.register(ResearchTime_1.ResearchTime);
    (0, freeAdvanceRules_1.registerFreeAdvances)(game, 'civ3-science', freeAdvance_1.costOf);
    game.rules.register(...(0, action_1.default)(game.playerResearch), ...(0, added_1.default)(game.advances, game.playerResearch, game.rules), ...(0, complete_1.default)(game.engine), ...(0, cost_1.default)({
        clientRegistry: game.clients,
        gameDifficultyRegistry: game.difficulty,
        interactionRegistry: game.interactions,
        landMassRegistry: game.landMasses,
        playerRegistry: game.players,
        playerResearchRegistry: game.playerResearch,
        ruleRegistry: game.rules,
    }), ...(0, process_yield_1.default)(game.playerResearch, game.rules, game.playerGovernments));
    // Which advances a player can research, from the entries in `Requirements`: their rules land where the research
    //  rules always were, so nothing else moves in the order rules run.
    game.requirements.add(requirements_1.deriveRequirementsRules, ...Requirements_1.default);
    game.rules.register((0, requirements_1.futureTechnology)(game.advances), ...(0, started_1.default)(game.engine), ...(0, turn_start_1.default)(game.playerResearch, game.rules), ...(0, time_1.default)(game), ...(0, free_advances_1.default)(game));
};
exports.register = register;
// The plugin loader imports each package for this side effect. Until it passes
// a `Game` of its own, dropping it would produce a game with silently absent
// rules — no error, just wrong behaviour.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map