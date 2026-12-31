"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.dependenciesOf = void 0;
const AidGiven_1 = require("./Records/AidGiven");
const AttitudeEntry_1 = require("./Records/AttitudeEntry");
const alliance_1 = require("./Rules/alliance");
const attitude_1 = require("./Rules/attitude");
const war_1 = require("./Rules/war");
const contact_1 = require("./Rules/contact");
const embargo_1 = require("./Rules/embargo");
const protection_1 = require("./Rules/protection");
const protection_2 = require("./lib/protection");
const attitude_2 = require("./lib/attitude");
const captured_1 = require("./Rules/City/captured");
const created_1 = require("./Rules/City/created");
const transferred_1 = require("./Rules/City/transferred");
const expired_1 = require("./Rules/Declaration/expired");
const interaction_1 = require("./Rules/Negotiation/interaction");
const restarts_clock_1 = require("./Rules/Negotiation/restarts-clock");
const step_1 = require("./Rules/Negotiation/step");
const government_changed_1 = require("./Rules/Player/government-changed");
const may_negotiate_1 = require("./Rules/Player/may-negotiate");
const turn_start_1 = require("./Rules/Player/turn-start");
const visibility_changed_1 = require("./Rules/Player/visibility-changed");
const resolved_1 = require("./Rules/Proposal/resolved");
const offers_1 = require("@civ-clone/base-diplomacy/lib/rules/offers");
const shamPeaceEnded_1 = require("@civ-clone/base-diplomacy/lib/rules/shamPeaceEnded");
const terms_1 = require("./Rules/Deal/terms");
const created_2 = require("./Rules/Interaction/created");
const defeated_1 = require("./Rules/Unit/defeated");
const detonated_1 = require("./Rules/Unit/detonated");
const leader_met_1 = require("./Rules/Unit/leader-met");
const meets_1 = require("./Rules/Unit/meets");
const built_1 = require("./Rules/TileImprovement/built");
const created_3 = require("./Rules/Unit/created");
const makes_contact_1 = require("./Rules/Unit/makes-contact");
const moved_1 = require("./Rules/Unit/moved");
const core_game_1 = require("@civ-clone/core-game");
const nuclear_1 = require("../bombard/lib/nuclear");
const standing_1 = require("./lib/standing");
const dependenciesOf = (game) => ({
    cityRegistry: game.cities,
    clientRegistry: game.clients,
    gameDifficultyRegistry: game.difficulty,
    interactionRegistry: game.interactions,
    landMassRegistry: game.landMasses,
    playerGovernmentRegistry: game.playerGovernments,
    playerRegistry: game.players,
    playerResearchRegistry: game.playerResearch,
    playerTreasuryRegistry: game.playerTreasuries,
    ruleRegistry: game.rules,
    traitRegistry: game.traits,
    turn: game.turn,
    unitRegistry: game.units,
    attitude: (holder, toward) => (0, attitude_2.attitudeOf)(game, holder, toward),
});
exports.dependenciesOf = dependenciesOf;
const register = (game) => {
    const dependencies = (0, exports.dependenciesOf)(game), sightingDependencies = {
        cityRegistry: game.cities,
        interactionRegistry: game.interactions,
        playerWorldRegistry: game.playerWorlds,
        ruleRegistry: game.rules,
        turn: game.turn,
    };
    game.classes.register(AidGiven_1.default, AttitudeEntry_1.default);
    (0, terms_1.default)(game, dependencies);
    game.rules.register(...(0, alliance_1.default)(game, dependencies), ...(0, attitude_1.default)(game), ...(0, contact_1.default)(game), ...(0, embargo_1.default)(game), ...(0, protection_1.default)(game), ...(0, captured_1.default)(game.interactions, sightingDependencies), ...(0, created_1.default)(sightingDependencies), ...(0, transferred_1.default)(sightingDependencies), ...(0, expired_1.default)(game.engine), ...(0, created_2.default)(dependencies), ...(0, interaction_1.default)(dependencies), ...(0, restarts_clock_1.default)(dependencies), ...(0, step_1.default)(dependencies, game.rng), ...(0, offers_1.default)('civ3-diplomacy', dependencies, {
        senateAccepts: (player) => (0, standing_1.republican)(dependencies, player),
    }), ...(0, government_changed_1.default)(dependencies), ...(0, may_negotiate_1.default)(dependencies), ...(0, turn_start_1.default)(dependencies, game.rng, game.engine), ...(0, visibility_changed_1.default)(sightingDependencies), ...(0, resolved_1.default)(dependencies, game.rng), ...(0, defeated_1.default)(dependencies, game.engine), 
    // A sham peace only marks a sneak attack where its holder dropped the peace.
    ...(0, shamPeaceEnded_1.default)('civ3-diplomacy', dependencies), ...(0, leader_met_1.default)(dependencies), ...(0, detonated_1.default)(dependencies, undefined, (unit, tile) => (0, nuclear_1.isStopped)(unit, tile, game), (attacker, victims, tiles) => {
        (0, attitude_2.rememberStrike)(game, attacker, victims);
        victims
            .filter((victim) => (0, protection_2.callsForAid)(victim, tiles))
            .forEach((victim) => (0, protection_2.comeToAid)(game, attacker, victim, victims));
    }), ...(0, meets_1.default)(dependencies), ...(0, built_1.default)(dependencies), ...(0, created_3.default)(dependencies), ...(0, makes_contact_1.default)(dependencies), ...(0, moved_1.default)(dependencies), ...(0, war_1.default)(game, dependencies));
};
exports.register = register;
// The plugin loader imports each package for this side effect. Until it passes
// a `Game` of its own, dropping it would produce a game with silently absent
// rules — no error, just wrong behaviour.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map