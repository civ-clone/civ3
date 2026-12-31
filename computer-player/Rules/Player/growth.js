"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.upkeepOf = exports.RESERVE_PER_CITY = exports.RESERVE = exports.KEEN = exports.WONDERS_ANYWAY = exports.CITIES_FOR_WONDERS = void 0;
// What a computer player puts first while it is small: cities before Wonders, a government before anything else that can
//  be learnt, and learning before a treasury it has no use for. Ours, as how the original's decide isn't known.
const settling_1 = require("../../lib/settling");
const AdvanceGrade_1 = require("@civ-clone/base-leader-personality/Rules/Player/AdvanceGrade");
const Build_1 = require("@civ-clone/core-city-build/Rules/Build");
const BuildWeight_1 = require("@civ-clone/base-leader-personality/Rules/Player/BuildWeight");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Governments_1 = require("../../../government/Governments");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const ScienceRateWanted_1 = require("@civ-clone/base-strategy-ai/Rules/ScienceRateWanted");
const Units_1 = require("../../../unit/Units");
const unitUpkeep_1 = require("../../../treasury/lib/unitUpkeep");
const Wonder_1 = require("@civ-clone/core-wonder/Wonder");
const governmentOf_1 = require("../../../government/lib/governmentOf");
const isHuman_1 = require("../../../difficulty/isHuman");
const buildings_1 = require("../../../city-improvement/lib/buildings");
const toGovernment_1 = require("../../lib/toGovernment");
/** Nobody starts a Wonder with fewer cities than this, before this turn. */
exports.CITIES_FOR_WONDERS = 6;
exports.WONDERS_ANYWAY = 100;
/** How much keener a player still under Despotism is on what leads it to another government. */
exports.KEEN = 12;
/** What it keeps back for each city, where gold buys nothing. */
exports.RESERVE = 30;
exports.RESERVE_PER_CITY = 5;
/** All `player` pays in a turn for buildings and units, which with no tax comes out of what they have. */
const upkeepOf = (player, game) => (0, unitUpkeep_1.unitGold)((0, unitUpkeep_1.unitUpkeep)(player, game)) +
    (0, buildings_1.playerBuildings)(player, game).reduce((total, { entry }) => { var _a; return total + ((_a = entry.upkeep) !== null && _a !== void 0 ? _a : 0); }, 0);
exports.upkeepOf = upkeepOf;
const getRules = (game) => [
    new BuildWeight_1.default('civ3-computer-player:player/build-weight/cities-before-wonders', new Criterion_1.default((player, item) => Object.prototype.isPrototypeOf.call(Wonder_1.default, item) &&
        game.turn.value() < exports.WONDERS_ANYWAY &&
        game.cities.getByPlayer(player).length < exports.CITIES_FOR_WONDERS), new Effect_1.default(() => 0)),
    new AdvanceGrade_1.default('civ3-computer-player:player/advance-grade/government', new Criterion_1.default((player) => game.playerGovernments.getByPlayer(player).is(Governments_1.Despotism)), new Effect_1.default((player, AdvanceType) => (0, toGovernment_1.default)(game.playerResearch.getByPlayer(player)).has(AdvanceType)
        ? exports.KEEN
        : 0)),
    // Where people are what hurries a build, gold is only good for learning faster.
    new ScienceRateWanted_1.default('civ3-computer-player:player/science-rate', new Criterion_1.default((player, { gold }) => (0, governmentOf_1.default)(player, game).hurriesWith !== 'gold' &&
        gold >
            exports.RESERVE +
                exports.RESERVE_PER_CITY * game.cities.getByPlayer(player).length +
                (0, exports.upkeepOf)(player, game)), new Effect_1.default((player, { luxuries }) => 10 - luxuries)),
    // Settlers a city never grows enough to send would hold up all it could build.
    new Build_1.Build('civ3-computer-player:city/build/settlers', Units_1.Settlers, new Criterion_1.default((city) => !(0, isHuman_1.default)(city.player(), game.clients)), new Criterion_1.default((city, item) => item === Units_1.Settlers), new Effect_1.default((city) => new Criterion_1.default(() => (0, settling_1.mayMakeSettlers)(city, game)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=growth.js.map