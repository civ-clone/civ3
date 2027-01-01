"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.cultureMade = exports.OLD = void 0;
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Culture_1 = require("@civ-clone/base-yield-culture/Culture");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const buildings_1 = require("../../../city-improvement/lib/buildings");
const Foreigners_1 = require("../../Foreigners");
const mobilise_1 = require("../../../mobilisation/lib/mobilise");
const governmentOf_1 = require("../../../government/lib/governmentOf");
const CityHeritage_1 = require("../../CityHeritage");
/** How many years old a building is when it makes twice the culture. */
exports.OLD = 1000;
const cultureMade = (culture, builtIn, year) => (year - builtIn >= exports.OLD ? culture * 2 : culture);
exports.cultureMade = cultureMade;
const makers = buildings_1.allBuildings.filter(({ culture }) => culture !== undefined), cultureByName = new Map(makers.map(({ building, culture }) => [building.name, culture]));
/** What a city's owner has built there makes culture, twice as much once it is a thousand years old. */
const getRules = (game) => {
    // Of what was built there, what still stands: a building sold or lost makes no more.
    const madeIn = (city) => {
        var _a, _b;
        const built = (_b = (_a = game.extension(CityHeritage_1.cityHeritages).getByCity(city)) === null || _a === void 0 ? void 0 : _a.built()) !== null && _b !== void 0 ? _b : {}, standing = new Set(game.cityImprovements
            .getByCity(city)
            .map((building) => building.constructor.name));
        return Object.entries(built)
            .filter(([building]) => standing.has(building))
            .reduce((total, [building, builtIn]) => {
            var _a;
            return total +
                (0, exports.cultureMade)((_a = cultureByName.get(building)) !== null && _a !== void 0 ? _a : 0, builtIn, game.year.value());
        }, 0);
    };
    // A government that has no time for other peoples makes no culture where most are of one.
    const isWelcome = (city) => !(0, governmentOf_1.default)(city.player(), game).xenophobic ||
        game
            .extension(Foreigners_1.foreigners)
            .getByCity(city)
            .reduce((total, entry) => total + entry.citizens(), 0) *
            2 <=
            game.cityGrowth.getByCity(city).size();
    // A civilization that has turned to making war has half the time for it.
    const culture = (city) => (0, mobilise_1.isMobilised)(city.player(), game)
        ? Math.floor(madeIn(city) / 2)
        : madeIn(city);
    return [
        new Yield_1.default('civ3-culture:city/yield/culture', new Criterion_1.default((city) => culture(city) > 0), new Criterion_1.default(isWelcome), new Effect_1.default((city) => new Culture_1.default(culture(city))), new Description_1.default(...makers.map(({ building, culture }) => ({
            type: 'city_yield',
            subject: building,
            yield: Culture_1.default,
            value: culture,
        })))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map