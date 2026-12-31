"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.touristGold = exports.touristsByAge = void 0;
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("../../../city/Yields");
const CityHeritage_1 = require("../../../culture/CityHeritage");
/** The gold that those who come to see a Wonder bring each turn, by how many years old it is at least, oldest first. */
exports.touristsByAge = [
    [2501, 14],
    [2251, 12],
    [2001, 10],
    [1876, 8],
    [1751, 6],
    [1501, 4],
    [1000, 2],
];
const touristGold = (age) => { var _a, _b; return (_b = (_a = exports.touristsByAge.find(([years]) => age >= years)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : 0; };
exports.touristGold = touristGold;
/**
 * An old Wonder brings its city gold, more as it ages. Only those its owner built there count, as with the culture they
 *  make: a city that changes hands starts afresh.
 */
const getRules = (table, game) => {
    const drawing = table.filter(({ tourism }) => tourism), broughtTo = (city) => {
        const heritage = game.extension(CityHeritage_1.cityHeritages).getByCity(city);
        return heritage === null
            ? []
            : drawing
                .map(({ building }) => [
                building.name,
                heritage.builtIn(building.name),
                game.cityImprovements
                    .getByCity(city)
                    .some((standing) => standing instanceof building),
            ])
                .filter(([, builtIn, standing]) => builtIn !== null && standing)
                .map(([building, builtIn]) => [
                building,
                (0, exports.touristGold)(game.year.value() - builtIn),
            ])
                .filter(([, gold]) => gold > 0);
    };
    return [
        new Yield_1.default('civ3-wonder:city/yield/tourists', new Criterion_1.default((city) => broughtTo(city).length > 0), new Effect_1.default((city) => broughtTo(city).map(([building, gold]) => new Yields_1.Gold(gold, building)))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=tourists.js.map