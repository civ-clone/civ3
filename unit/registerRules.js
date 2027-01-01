"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const ArmyMembers_1 = require("./ArmyMembers");
const action_1 = require("./Rules/Unit/action");
const army_1 = require("./Rules/Unit/army");
const attacks_1 = require("./Rules/Unit/attacks");
const wheels_1 = require("./Rules/Unit/wheels");
const activate_1 = require("./Rules/Unit/activate");
const Requirements_1 = require("./Requirements");
const build_1 = require("./Rules/City/build");
const deriveBuildRules_1 = require("../city/lib/deriveBuildRules");
const buildCost_1 = require("./Rules/City/buildCost");
const buildingComplete_1 = require("./Rules/City/buildingComplete");
const canJoinCity_1 = require("./Rules/Unit/canJoinCity");
const joined_1 = require("./Rules/Unit/joined");
const canStow_1 = require("./Rules/Unit/canStow");
const captured_1 = require("./Rules/City/captured");
const created_1 = require("./Rules/City/created");
const created_2 = require("./Rules/Unit/created");
const defeated_1 = require("./Rules/Unit/defeated");
const destroyed_1 = require("./Rules/Unit/destroyed");
const detonated_1 = require("./Rules/Unit/detonated");
const expectedMovementCost_1 = require("./Rules/Unit/expectedMovementCost");
const shortStepChance_1 = require("./Rules/Unit/shortStepChance");
const halted_1 = require("./Rules/Unit/halted");
const hold_1 = require("./Rules/City/hold");
const impassable_1 = require("./Rules/Unit/impassable");
const lostAtSea_1 = require("./Rules/Unit/lostAtSea");
const moved_1 = require("./Rules/Unit/moved");
const mayBePillaged_1 = require("@civ-clone/base-unit-action-pillage/lib/mayBePillaged");
const pillageTarget_1 = require("@civ-clone/base-unit-action-pillage/lib/pillageTarget");
const shared_work_1 = require("./Rules/Unit/shared-work");
const movementCost_1 = require("./Rules/Unit/movementCost");
const action_2 = require("./Rules/Player/action");
const stowed_1 = require("./Rules/Unit/stowed");
const combat_1 = require("./Rules/Unit/combat");
const capture_1 = require("./Rules/Unit/capture");
const UnitNationality_1 = require("./UnitNationality");
const enslaved_1 = require("./Rules/Unit/enslaved");
const retreated_1 = require("./Rules/Unit/retreated");
const barricades_1 = require("./Rules/Unit/barricades");
const zoneShots_1 = require("./Rules/Unit/zoneShots");
const healing_1 = require("./Rules/Unit/healing");
const strength_1 = require("./Rules/Unit/strength");
const unseen_1 = require("./lib/unseen");
const submerged_1 = require("@civ-clone/base-unit-seen/lib/submerged");
const traits_1 = require("./Rules/Unit/traits");
const transferred_1 = require("./Rules/Unit/transferred");
const turnEnd_1 = require("./Rules/Player/turnEnd");
const yield_1 = require("./Rules/Unit/yield");
const upgrade_1 = require("./Rules/Unit/upgrade");
const upgradedRules_1 = require("@civ-clone/base-unit-upgrade/lib/upgradedRules");
const unsupported_1 = require("./Rules/Unit/unsupported");
const ownWork_1 = require("./lib/ownWork");
const unitTable_1 = require("./unitTable");
const validateMove_1 = require("./Rules/Unit/validateMove");
const core_game_1 = require("@civ-clone/core-game");
const register = (game) => {
    // No city builds these, so they are nowhere else a loaded game could find them.
    game.classes.register(...unitTable_1.unitTable.filter(({ neverBuilt }) => neverBuilt).map(({ unit }) => unit));
    game.classes.register(ArmyMembers_1.default, UnitNationality_1.default);
    (0, ownWork_1.default)(game);
    // First, so that no rule below can be asked about a unit before its traits are declared.
    game.rules.register(...(0, traits_1.default)());
    game.rules.register(...(0, action_1.default)(game), ...(0, activate_1.default)(game.unitImprovements), ...(0, build_1.default)(game));
    // Which units a city may build, from the entries in `Requirements`: their rules land where the build rules always
    //  were, between the rules above and below, so nothing else moves in the order rules run.
    game.requirements.add((0, deriveBuildRules_1.default)(game), ...Requirements_1.buildRequirements);
    game.requirements.add(null, ...Requirements_1.describedRequirements);
    game.rules.register(...(0, buildCost_1.default)(), ...(0, buildingComplete_1.default)(game), ...(0, hold_1.default)(game), ...(0, created_1.default)(game.cityBuilds, game.clients, game.units, game.rules, game.tileImprovements), ...(0, canJoinCity_1.default)(game), ...(0, joined_1.default)(game), ...(0, canStow_1.default)(), ...(0, captured_1.default)(game), ...(0, created_2.default)(game.units, game.engine), ...(0, defeated_1.default)(game), ...(0, destroyed_1.default)(game.units, game.unitImprovements, game.engine, game.transports, game.unitLosses), ...(0, detonated_1.default)(game), ...(0, expectedMovementCost_1.default)(), ...(0, shortStepChance_1.default)(), ...(0, impassable_1.default)(game.interactions, game.tileImprovements, game.workedTiles, game.rules), ...(0, halted_1.default)(game.engine), ...(0, lostAtSea_1.default)(game.engine, game.unitLosses, game.transports), ...(0, moved_1.default)(game.transports, game.rules, game.rng, game.engine, game.cities, game.turn, game.interactions, game.units), ...(0, movementCost_1.default)(game), ...(0, shared_work_1.default)(game), ...(0, action_2.default)(game.units), (0, pillageTarget_1.default)('civ3-unit', (0, mayBePillaged_1.default)(game.rules, action_1.pillageable), action_1.pillageOrder), ...(0, stowed_1.default)(game.rules, game.turn, game.units), 
    // Submarines, and the missiles they carry: found by what detects them, or by running into one.
    ...(0, submerged_1.submergedRules)('civ3-unit', game, undefined, (vessel, player, tile) => (0, unseen_1.hasFound)(vessel, player, tile, game)), ...(0, transferred_1.default)(game.unitImprovements, game.engine, game.rules), ...(0, turnEnd_1.default)(game), ...(0, attacks_1.default)(game), ...(0, wheels_1.default)(game), ...(0, strength_1.default)(game), ...(0, combat_1.default)(game), ...(0, retreated_1.default)(game), 
    // After its last shots, as whoever stops at a Barricade has still passed somebody on the way.
    ...(0, zoneShots_1.default)(game), ...(0, barricades_1.default)(game), ...(0, capture_1.default)(game), ...(0, enslaved_1.default)(game), ...(0, healing_1.default)(game), ...(0, yield_1.default)(game.transports), ...(0, army_1.default)(game), ...(0, unsupported_1.default)(game.engine), ...(0, upgrade_1.default)(game), ...(0, validateMove_1.default)());
    (0, upgradedRules_1.registerUpgradedEmit)(game.rules, game.engine, 'civ3-unit:unit/upgraded/emit');
};
exports.register = register;
// The plugin loader imports each package for this side effect. Until it passes
// a `Game` of its own, dropping it would produce a game with silently absent
// rules — no error, just wrong behaviour.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map