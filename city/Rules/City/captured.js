"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const CityGrowthRegistry_1 = require("@civ-clone/core-city-growth/CityGrowthRegistry");
const CityBuildRegistry_1 = require("@civ-clone/core-city-build/CityBuildRegistry");
const Engine_1 = require("@civ-clone/core-engine/Engine");
const AvailableSpecialistRegistry_1 = require("@civ-clone/core-city/AvailableSpecialistRegistry");
const SpecialistRegistry_1 = require("@civ-clone/core-city/SpecialistRegistry");
const ClientRegistry_1 = require("@civ-clone/core-client/ClientRegistry");
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const RuleIds_1 = require("../../RuleIds");
const capturedBuild_1 = require("../../lib/capturedBuild");
const isHuman_1 = require("../../../difficulty/isHuman");
const assignWorkers_1 = require("../../lib/assignWorkers");
const PlayerWorldRegistry_1 = require("@civ-clone/core-player-world/PlayerWorldRegistry");
const WorkedTileRegistry_1 = require("@civ-clone/core-city/WorkedTileRegistry");
const revolt_1 = require("../../../unit/lib/revolt");
const getRules = (cityGrowthRegistry = CityGrowthRegistry_1.instance, cityBuildRegistry = CityBuildRegistry_1.instance, engine = Engine_1.instance, playerWorldRegistry = PlayerWorldRegistry_1.instance, workedTileRegistry = WorkedTileRegistry_1.instance, specialistRegistry = SpecialistRegistry_1.instance, availableSpecialistRegistry = AvailableSpecialistRegistry_1.instance, clientRegistry = ClientRegistry_1.instance, 
// Whether a city of a single citizen is taken as it is, rather than destroyed.
outlasts = () => false) => [
    new Captured_1.default('civ3-city:city/captured/reset-build-progress', new Effect_1.default((capturedCity) => cityBuildRegistry.getByCity(capturedCity).progress().set(0))),
    new Captured_1.default(
    // Auto is the previous owner's standing order, not the city's.
    'civ3-city:city/captured/stop-auto', new Effect_1.default((capturedCity) => cityBuildRegistry.getByCity(capturedCity).setAuto(false))),
    // A computer player chooses the city's build again. After `stop-auto`, so that nothing chooses for the city.
    new Captured_1.default('civ3-city:city/captured/clear-build', new Criterion_1.default((capturedCity, capturingPlayer) => !(0, isHuman_1.default)(capturingPlayer, clientRegistry)), new Effect_1.default((capturedCity) => (0, capturedBuild_1.default)(cityBuildRegistry.getByCity(capturedCity)))),
    new Captured_1.default(
    // A person keeps what the city was building, at their own price.
    RuleIds_1.KEEP_BUILD_RULE, new Criterion_1.default((capturedCity, capturingPlayer) => (0, isHuman_1.default)(capturingPlayer, clientRegistry)), new Effect_1.default((capturedCity) => {
        const cityBuild = cityBuildRegistry.getByCity(capturedCity);
        if (cityBuild.building() === null) {
            cityBuild.setCleared('captured');
            return;
        }
        // The previous owner's queue goes, as it does when the build is cleared.
        cityBuild.clearQueue();
        // What its new owner can't build, a small Wonder they have already say, is dropped.
        cityBuild.revalidate();
        if (cityBuild.building() !== null) {
            cityBuild.reprice();
        }
    })),
    // A captured city loses a citizen, unless it went over of its own accord. One with a single citizen keeps them if it
    //  has any culture, or is its captor's own again, and is destroyed if not.
    new Captured_1.default('civ3-city:city/captured/shrink', new Criterion_1.default((capturedCity, capturingPlayer, player, cause) => !(0, revolt_1.isRevolt)(cause)), new Effect_1.default((capturedCity, capturingPlayer) => {
        const growth = cityGrowthRegistry.getByCity(capturedCity);
        if (growth.size() > 1 || !outlasts(capturedCity, capturingPlayer)) {
            growth.shrink(Captured_1.default);
        }
    })),
    // The food box is the new owner's. A city that shrank has had it worked out already, and one that's gone has none
    //  (checked here, as every `Criterion` is evaluated before any `Effect` runs).
    new Captured_1.default('civ3-city:city/captured/set-growth-cost', new Effect_1.default((capturedCity) => {
        if (capturedCity.destroyed()) {
            return;
        }
        cityGrowthRegistry.getByCity(capturedCity).setCost();
    })),
    new Captured_1.default('civ3-city:city/captured/emit', 
    // The cause goes with it, so that a listener can tell a conquest from a revolt.
    new Effect_1.default((capturedCity, capturingPlayer, player, cause) => {
        engine.emit('city:captured', capturedCity, capturingPlayer, player, cause);
    })),
    new Captured_1.default('civ3-city:city/captured/reassign-workers', new Effect_1.default((capturedCity) => {
        // `shrink` above destroys a size 1 `City`, which releases its tiles, and assigning any now would leave them held
        // by a `City` that no longer exists. Checked here rather than as a `Criterion`: every `Criterion` is evaluated
        // before any `Effect` runs, so one would still see the `City` as it was before `shrink`.
        if (capturedCity.destroyed()) {
            return;
        }
        (0, assignWorkers_1.reassignWorkers)(capturedCity, playerWorldRegistry, cityGrowthRegistry, workedTileRegistry, specialistRegistry, availableSpecialistRegistry);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=captured.js.map