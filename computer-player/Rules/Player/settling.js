"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const CitySite_1 = require("@civ-clone/base-strategy-ai/Rules/CitySite");
const landWork_1 = require("../../lib/landWork");
const settling_1 = require("../../lib/settling");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const SettlersFirst_1 = require("@civ-clone/base-strategy-ai/Rules/SettlersFirst");
const TerrainJobs_1 = require("@civ-clone/base-strategy-terrain-work/Rules/TerrainJobs");
const TerrainWorkSite_1 = require("@civ-clone/base-strategy-terrain-work/Rules/TerrainWorkSite");
const TerrainWorkersWanted_1 = require("@civ-clone/base-strategy-ai/Rules/TerrainWorkersWanted");
const NO_SITE = { worth: 0, crowded: false };
/**
 * What the shared computer players ask a rule set about settling and working the land: this is ours, as how the
 *  original's decide isn't known.
 */
const getRules = (game) => {
    const landWork = new landWork_1.LandWork(game), settling = new settling_1.Settling(game);
    return [
        new CitySite_1.default('civ3-computer-player:player/city-site', new Effect_1.default((player, tile) => { var _a; return (_a = settling.site(player, tile)) !== null && _a !== void 0 ? _a : NO_SITE; })),
        new SettlersFirst_1.default('civ3-computer-player:city/settlers-first', new Criterion_1.default((city) => settling.settlersFirst(city)), new Effect_1.default(() => true)),
        new TerrainWorkersWanted_1.default('civ3-computer-player:player/workers-wanted', new Effect_1.default((player) => settling.workersWanted(player))),
        new TerrainJobs_1.default('civ3-computer-player:tile/terrain-jobs', new Effect_1.default((tile, player) => landWork.jobs(tile, player))),
        new TerrainWorkSite_1.default('civ3-computer-player:tile/terrain-work-site', new Effect_1.default((tile, player, job) => landWork.allows(tile, player, job))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=settling.js.map