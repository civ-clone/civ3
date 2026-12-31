"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.BETWEEN_VILLAGES = exports.LAND_PER_VILLAGE = void 0;
const core_game_1 = require("@civ-clone/core-game");
const placement_1 = require("@civ-clone/base-goody-hut/lib/placement");
const entering_1 = require("@civ-clone/base-goody-hut/lib/entering");
const ActionPerformed_1 = require("@civ-clone/core-goody-hut/Rules/ActionPerformed");
const Built_1 = require("@civ-clone/core-world/Rules/Built");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Distribution_1 = require("@civ-clone/core-goody-hut/Rules/Distribution");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const Unit_1 = require("@civ-clone/base-goody-hut-unit/Rules/Unit");
const Units_1 = require("../unit/Units");
const action_1 = require("./Rules/GoodyHut/action");
const discovered_1 = require("./Rules/GoodyHut/discovered");
const opensVillages_1 = require("./lib/opensVillages");
const outcomes_1 = require("@civ-clone/base-goody-hut/lib/outcomes");
const terrainTable_1 = require("../world/terrainTable");
/** One tile of land in this many has a village, on ground a city could stand on, and none is this near another. */
exports.LAND_PER_VILLAGE = 32;
exports.BETWEEN_VILLAGES = 2;
const register = (game) => game.rules.register(...(0, action_1.default)(game), ...(0, discovered_1.default)(game), new Unit_1.default('civ3-goody-hut:goody-hut/unit/warrior', new Effect_1.default((0, outcomes_1.randomUnit)([Units_1.Warrior], game.rng, game.rules))), new ActionPerformed_1.default('civ3-goody-hut:goody-hut/action-performed/told', new Effect_1.default((0, entering_1.emitHutActionPerformed)(game.engine))), new Moved_1.default('civ3-goody-hut:unit/moved/village', new Criterion_1.default(opensVillages_1.default), new Criterion_1.default((0, entering_1.onHut)(game.goodyHuts)), new Effect_1.default((0, entering_1.enterHut)(game.goodyHuts))), new Moved_1.default('civ3-goody-hut:unit/moved/village-scattered', new Criterion_1.default((unit) => !(0, opensVillages_1.default)(unit)), new Criterion_1.default((0, entering_1.onHut)(game.goodyHuts)), new Effect_1.default((unit) => game.goodyHuts.unregister(game.goodyHuts.getByTile(unit.tile())))), new Distribution_1.default('civ3-goody-hut:goody-hut/distribution/ground', new Criterion_1.default((tile) => { var _a; return tile.isLand() && ((_a = (0, terrainTable_1.terrainEntry)(tile.terrain())) === null || _a === void 0 ? void 0 : _a.city) === true; })), new Distribution_1.default('civ3-goody-hut:goody-hut/distribution/apart', new Criterion_1.default((0, placement_1.noHutWithin)(exports.BETWEEN_VILLAGES, game.goodyHuts))), new Distribution_1.default('civ3-goody-hut:goody-hut/distribution/chance', new Criterion_1.default((0, placement_1.chance)(1 / exports.LAND_PER_VILLAGE, game.rng))), new Built_1.default('civ3-goody-hut:world/built/villages', new Effect_1.default((0, placement_1.distributeHuts)(game.goodyHuts, game.rules))));
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map