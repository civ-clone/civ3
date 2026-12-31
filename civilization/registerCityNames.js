"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerCityNames = exports.spareNames = void 0;
const roster_1 = require("@civ-clone/base-civilizations/roster");
const CityName_1 = require("@civ-clone/core-civilization/CityName");
const CityNameRegistry_1 = require("@civ-clone/core-civilization/CityNameRegistry");
const civilizationTable_1 = require("./civilizationTable");
const ownNothing_1 = require("./ownNothing");
/** Names for anybody's cities, once a civilization has used its own. None is on a civilization's own list. */
exports.spareNames = [
    'Cannae',
    'Cremona',
    'Crete',
    'Cunaxa',
    'Dublin',
    'Issus',
    'Prague',
    'Salamis',
    'Salzburg',
    'Tarsus',
    'Toronto',
    'Geneva',
    'Vilnius',
    'Riga',
    'Zagreb',
    'Sofia',
    'Belgrade',
    'Bratislava',
    'Ljubljana',
    'Tallinn',
    'Reykjavik',
    'Valletta',
    'Wellington',
    'Canberra',
    'Quito',
    'Lima',
    'La Paz',
    'Montevideo',
];
/**
 * City names for the civilizations whose packages register none, the first of each its capital, and names for anybody.
 *  A name two civilizations have goes to the one it belongs to (`cityNameMoves`): Babylon's list has Sumer's cities.
 */
const registerCityNames = (cityNameRegistry = CityNameRegistry_1.instance) => {
    const has = (civilization) => civilizationTable_1.civilizationTable.some((entry) => entry.civilization === civilization);
    roster_1.cityNameMoves
        .filter(([, from, to]) => has(from) && has(to))
        .forEach(([name, from]) => cityNameRegistry
        .filter((entry) => entry.name() === name && entry.civilization() === from)
        .forEach((entry) => cityNameRegistry.unregister(entry)));
    ownNothing_1.default.forEach(([civilization, , names]) => names.forEach((name, index) => cityNameRegistry.register(new CityName_1.default(name, civilization, index === 0))));
    roster_1.extraCityNames
        .filter(([civilization]) => has(civilization))
        .forEach(([civilization, names]) => names.forEach((name) => cityNameRegistry.register(new CityName_1.default(name, civilization))));
    exports.spareNames.forEach((name) => cityNameRegistry.register(new CityName_1.default(name, null)));
};
exports.registerCityNames = registerCityNames;
exports.default = exports.registerCityNames;
//# sourceMappingURL=registerCityNames.js.map