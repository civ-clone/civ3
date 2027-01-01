"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isEnough = exports.wonOver = exports.persuasion = exports.isImmune = void 0;
const Governments_1 = require("../../government/Governments");
const cityStatus_1 = require("../../city-happiness/lib/cityStatus");
const standing_1 = require("../../culture/lib/standing");
const buildings_1 = require("../../city-improvement/lib/buildings");
const flips_1 = require("../../culture/lib/flips");
const Foreigners_1 = require("../../culture/Foreigners");
const relations_1 = require("../../government/lib/relations");
const governmentOf_1 = require("../../government/lib/governmentOf");
const agents_1 = require("./agents");
const VETERAN = 10, EACH_GUARD = 5, RESISTANT_BUILDING = 20, CAPITAL = 40, OWN_PEOPLE = 20, 
// Ours: that they count is the original's, but not how much.
DISORDER = 20, CELEBRATION = 20, 
/** The share of a city's people that has to be won over. */
ENOUGH = 3 / 4;
/** Whether nobody's propaganda works on `player`'s people. */
const isImmune = (player, game) => (0, governmentOf_1.default)(player, game).government === Governments_1.Democracy;
exports.isImmune = isImmune;
/** The chance, in percent, that `player` wins over a citizen of `city`: one of the city's owner's people. */
const persuasion = (city, player, game) => {
    const owner = city.player(), [ours, theirs] = [player, owner].map((who) => (0, governmentOf_1.default)(who, game).government);
    return (((0, agents_1.hasVeteranSpies)(player, game) ? VETERAN : 0) +
        (0, relations_1.appealTo)(ours, theirs) +
        ((0, cityStatus_1.civilDisorder)(city, game.pendingEffects) !== null
            ? DISORDER
            : (0, cityStatus_1.leaderCelebration)(city, game.pendingEffects) !== null
                ? -CELEBRATION
                : 0) +
        (0, standing_1.standingOf)((0, standing_1.empireCulture)(player, game), (0, standing_1.empireCulture)(owner, game))
            .propaganda -
        EACH_GUARD * (0, flips_1.garrisonOf)(city, game).length -
        ((0, buildings_1.activeBuildings)(city, game).some(({ entry }) => entry.resistsPropaganda)
            ? RESISTANT_BUILDING
            : 0) -
        ((0, flips_1.capitalOf)(owner, game) === city ? CAPITAL : 0));
};
exports.persuasion = persuasion;
/** How many of `city`'s people `player` wins over, each on their own. */
const wonOver = (city, player, game) => {
    var _a, _b;
    const size = game.cityGrowth.getByCity(city).size(), ownPeople = Math.min(size, (_b = (_a = game.extension(Foreigners_1.foreigners).of(city, player)) === null || _a === void 0 ? void 0 : _a.citizens()) !== null && _b !== void 0 ? _b : 0), chance = (0, exports.persuasion)(city, player, game);
    return Array.from({ length: size }).filter((_, index) => game.rng() * 100 < chance + (index < ownPeople ? OWN_PEOPLE : 0)).length;
};
exports.wonOver = wonOver;
/** Whether `citizens` are enough of `city`'s people for it to come over. */
const isEnough = (citizens, city, game) => citizens >= game.cityGrowth.getByCity(city).size() * ENOUGH;
exports.isEnough = isEnough;
//# sourceMappingURL=propaganda.js.map