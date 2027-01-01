"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hurryWithCitizens = exports.citizensToHurry = exports.citizensFor = exports.obeys = exports.mayHurry = exports.EMPTY_BOX = exports.SHIELDS_A_CITIZEN = void 0;
const handed_1 = require("./handed");
const CityImprovement_1 = require("@civ-clone/core-city-improvement/CityImprovement");
const Yields_1 = require("../../world/Yields");
const SmallWonders_1 = require("../../wonder/SmallWonders");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const Wonder_1 = require("@civ-clone/core-wonder/Wonder");
const CityStrain_1 = require("../CityStrain");
const cityStatus_1 = require("../../city-happiness/lib/cityStatus");
const governmentOf_1 = require("../../government/lib/governmentOf");
const buy_1 = require("@civ-clone/base-treasury/lib/buy");
const resisting_1 = require("../../culture/lib/resisting");
/** How many shields a citizen is worth, and how many times what's missing costs while the box is empty. */
exports.SHIELDS_A_CITIZEN = 20;
exports.EMPTY_BOX = 2;
/** What can be hurried at all: a unit or a building, never a Wonder of either kind or a part of the spaceship. */
const mayHurry = (cityBuild) => (0, buy_1.isBuying)(cityBuild, Unit_1.default) ||
    ((0, buy_1.isBuying)(cityBuild, CityImprovement_1.default) &&
        !(0, buy_1.isBuying)(cityBuild, Wonder_1.default) &&
        !(0, buy_1.isBuying)(cityBuild, SmallWonders_1.SmallWonder));
exports.mayHurry = mayHurry;
/** Whether the people of `city` would take such an order: not in disorder, nor while anybody there resists. */
const obeys = (city, game) => (0, cityStatus_1.civilDisorder)(city, game.pendingEffects) === null &&
    (0, resisting_1.default)(city, game) === 0;
exports.obeys = obeys;
/** How many citizens `shields` are, with nothing in the box yet or with something. */
const citizensFor = (shields, empty) => Math.ceil((shields * (empty ? exports.EMPTY_BOX : 1)) / exports.SHIELDS_A_CITIZEN);
exports.citizensFor = citizensFor;
/**
 * How many citizens it takes to finish what `city` builds, or `null` where they can't: only some governments spend
 *  them, and never more than half the city.
 */
const citizensToHurry = (city, game) => {
    const cityBuild = game.cityBuilds.getByCity(city);
    if ((0, governmentOf_1.default)(city.player(), game).hurriesWith !== 'citizens' ||
        !(0, exports.mayHurry)(cityBuild) ||
        !(0, exports.obeys)(city, game)) {
        return null;
    }
    const citizens = (0, exports.citizensFor)(cityBuild.remaining(), cityBuild.progress().value() === 0);
    return citizens * 2 <= game.cityGrowth.getByCity(city).size()
        ? citizens
        : null;
};
exports.citizensToHurry = citizensToHurry;
/** Spends those citizens. The city completes what it builds as it would have, at the start of its next turn. */
const hurryWithCitizens = (city, game) => {
    const citizens = (0, exports.citizensToHurry)(city, game);
    if (citizens === null) {
        return false;
    }
    const cityBuild = game.cityBuilds.getByCity(city), growth = game.cityGrowth.getByCity(city);
    (0, handed_1.noteHanded)(cityBuild, cityBuild.remaining(), game);
    cityBuild.add(new Yields_1.Production(cityBuild.remaining(), 'HurryWithCitizens'));
    game
        .extension(CityStrain_1.cityStrains)
        .forCity(city)
        .hurry(citizens * CityStrain_1.TURNS_A_CITIZEN);
    for (let spent = 0; spent < citizens; spent++) {
        growth.shrink(cityBuild);
    }
    return true;
};
exports.hurryWithCitizens = hurryWithCitizens;
exports.default = exports.hurryWithCitizens;
//# sourceMappingURL=hurry.js.map