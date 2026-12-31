"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Yields_1 = require("../../Yields");
const unitUpkeep_1 = require("../../lib/unitUpkeep");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Income_1 = require("@civ-clone/core-treasury/Rules/Income");
const turn_start_1 = require("../Player/turn-start");
const income_1 = require("@civ-clone/base-treasury/lib/income");
const collects_1 = require("../../lib/collects");
/** What a turn brings in and costs, as `city/process-yield/gold` and the units' upkeep move it. */
const getRules = (game) => [
    new Income_1.default('civ3-treasury:treasury/income/cities', new Effect_1.default((0, income_1.default)(Yields_1.Gold, Yields_1.CityImprovementMaintenanceGold, game.cities, (player) => (0, collects_1.default)(player, game.playerGovernments)))),
    new Income_1.default('civ3-treasury:treasury/income/units', new Effect_1.default((treasury) => {
        const due = treasury.yield() === Yields_1.Gold
            ? (0, unitUpkeep_1.unitGold)((0, unitUpkeep_1.unitUpkeep)(treasury.player(), game))
            : 0;
        return due === 0 ? [] : [{ source: turn_start_1.UNIT_UPKEEP, value: -due }];
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=income.js.map