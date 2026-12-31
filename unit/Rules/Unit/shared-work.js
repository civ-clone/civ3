"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.sharedJobs = void 0;
const SharedWork_1 = require("@civ-clone/core-unit/Rules/SharedWork");
const BuildingFortress_1 = require("@civ-clone/base-unit-action-build-fortress/Rules/BuildingFortress");
const BuildingIrrigation_1 = require("@civ-clone/base-unit-action-build-irrigation/Rules/BuildingIrrigation");
const BuildingMine_1 = require("@civ-clone/base-unit-action-build-mine/Rules/BuildingMine");
const BuildingRailroad_1 = require("@civ-clone/base-unit-action-build-railroad/Rules/BuildingRailroad");
const BuildingRoad_1 = require("@civ-clone/base-unit-action-build-road/Rules/BuildingRoad");
const BuildBarricade_1 = require("../../BuildBarricade");
const CleaningPollution_1 = require("@civ-clone/base-unit-action-clean-pollution/Rules/CleaningPollution");
const ClearingForest_1 = require("@civ-clone/base-unit-action-clear-forest/Rules/ClearingForest");
const ClearingJungle_1 = require("@civ-clone/base-unit-action-clear-jungle/Rules/ClearingJungle");
const ClearingSwamp_1 = require("@civ-clone/base-unit-action-clear-swamp/Rules/ClearingSwamp");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const PlantingForest_1 = require("@civ-clone/base-unit-action-plant-forest/Rules/PlantingForest");
const WorkRate_1 = require("@civ-clone/core-unit/Rules/WorkRate");
const Units_1 = require("../../Units");
const movementCost_1 = require("./movementCost");
const SharedJob_1 = require("@civ-clone/core-unit/Rules/SharedJob");
/** What a worker does that takes it turns, by the busy rule of each. */
exports.sharedJobs = [
    BuildBarricade_1.BuildingBarricade,
    BuildingFortress_1.default,
    BuildingIrrigation_1.default,
    BuildingMine_1.default,
    BuildingRailroad_1.default,
    BuildingRoad_1.default,
    CleaningPollution_1.default,
    ClearingForest_1.default,
    ClearingJungle_1.default,
    ClearingSwamp_1.default,
    PlantingForest_1.default,
];
/**
 * A player's workers doing the same job on a tile do it together, and are all done at once: "two Workers work twice as
 *  rapidly as one, and three can accomplish a task in one-third the standard time" (the manual). What's done stays with
 *  whoever is still at it.
 */
const getRules = (game) => [
    new SharedJob_1.default('civ3-unit:unit/shared-job/worker-jobs', new Criterion_1.default((BusyRule) => exports.sharedJobs.includes(BusyRule)), new Effect_1.default(() => true)),
    new SharedWork_1.default('civ3-unit:unit/shared-work', new Effect_1.default(() => ({ keepsWork: false, units: game.units }))),
    new WorkRate_1.default('civ3-unit:unit/work-rate', new Criterion_1.default((unit) => unit instanceof Units_1.Workers || unit instanceof Units_1.Crusader), new Effect_1.default((unit) => (0, movementCost_1.workerSpeed)(unit, game))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=shared-work.js.map