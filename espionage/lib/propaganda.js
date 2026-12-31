"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isWonOver = exports.persuasion = exports.isImmune = void 0;
const Governments_1 = require("../../government/Governments");
const standing_1 = require("../../culture/lib/standing");
const buildings_1 = require("../../city-improvement/lib/buildings");
const flips_1 = require("../../culture/lib/flips");
const Foreigners_1 = require("../../culture/Foreigners");
const governmentOf_1 = require("../../government/lib/governmentOf");
const agents_1 = require("./agents");
const governments = [
    Governments_1.Anarchy,
    Governments_1.Despotism,
    Governments_1.Monarchy,
    Governments_1.Communism,
    Governments_1.Republic,
    Governments_1.Democracy,
    Governments_1.Fascism,
    Governments_1.Feudalism,
];
/** How well each government's propaganda goes down with the people of each (the rules file's), in the order above. */
const appeal = [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [15, 0, -10, -15, -20, -30, 0, 0],
    [20, 15, 0, -5, -10, -25, 0, 0],
    [25, 20, 5, 0, -10, -20, 0, 0],
    [30, 25, 10, 8, 0, -5, 0, 0],
    [35, 30, 20, 10, 5, 0, 0, 0],
    [0, 0, -5, -20, -10, -10, 0, 0],
    [20, 15, 0, -10, -10, -20, -25, 0],
];
const VETERAN = 10, EACH_GUARD = 5, RESISTANT_BUILDING = 20, CAPITAL = 40, OWN_PEOPLE = 20, 
/** The share of a city's people that has to be won over. */
ENOUGH = 3 / 4;
/** Whether nobody's propaganda works on `player`'s people. */
const isImmune = (player, game) => (0, governmentOf_1.default)(player, game).government === Governments_1.Democracy;
exports.isImmune = isImmune;
/** The chance, in percent, that `player` wins over a citizen of `city`: one of the city's owner's people. */
const persuasion = (city, player, game) => {
    var _a, _b;
    const owner = city.player(), [ours, theirs] = [player, owner].map((who) => governments.indexOf((0, governmentOf_1.default)(who, game).government));
    return (((0, agents_1.hasVeteranSpies)(player, game) ? VETERAN : 0) +
        ((_b = (_a = appeal[ours]) === null || _a === void 0 ? void 0 : _a[theirs]) !== null && _b !== void 0 ? _b : 0) +
        (0, standing_1.standingOf)((0, standing_1.empireCulture)(player, game), (0, standing_1.empireCulture)(owner, game))
            .propaganda -
        EACH_GUARD * (0, flips_1.garrisonOf)(city, game).length -
        ((0, buildings_1.activeBuildings)(city, game).some(({ entry }) => entry.resistsPropaganda)
            ? RESISTANT_BUILDING
            : 0) -
        ((0, flips_1.capitalOf)(owner, game) === city ? CAPITAL : 0));
};
exports.persuasion = persuasion;
/**
 * Whether `player` wins over enough of `city`'s people for it to come over. In the original, those won over in vain are
 *  unhappy for a while, which isn't done here: nothing says for how long.
 */
const isWonOver = (city, player, game) => {
    var _a, _b;
    const size = game.cityGrowth.getByCity(city).size(), ownPeople = Math.min(size, (_b = (_a = game.extension(Foreigners_1.foreigners).of(city, player)) === null || _a === void 0 ? void 0 : _a.citizens()) !== null && _b !== void 0 ? _b : 0), chance = (0, exports.persuasion)(city, player, game);
    return (Array.from({ length: size }).filter((_, index) => game.rng() * 100 < chance + (index < ownPeople ? OWN_PEOPLE : 0)).length >=
        size * ENOUGH);
};
exports.isWonOver = isWonOver;
//# sourceMappingURL=propaganda.js.map