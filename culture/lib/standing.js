"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.empireCulture = exports.standingOf = exports.standings = void 0;
const CultureStore_1 = require("@civ-clone/base-yield-culture/CultureStore");
exports.standings = [
    { name: 'in-awe', ratio: 3, resistance: [40, 30], propaganda: 30 },
    { name: 'admirers', ratio: 2, resistance: [50, 40], propaganda: 25 },
    { name: 'impressed', ratio: 1, resistance: [60, 50], propaganda: 20 },
    { name: 'unimpressed', ratio: 3 / 4, resistance: [70, 60], propaganda: 10 },
    { name: 'dismissive', ratio: 1 / 2, resistance: [80, 70], propaganda: 5 },
    { name: 'disdainful', ratio: 0, resistance: [90, 80], propaganda: 3 },
];
/** How a civilization with `ours` stands to one with `theirs`. One with no culture has the lowest standing. */
const standingOf = (ours, theirs) => {
    var _a;
    return (_a = exports.standings.find(({ ratio }) => ours > 0 && ours >= ratio * theirs)) !== null && _a !== void 0 ? _a : exports.standings[exports.standings.length - 1];
};
exports.standingOf = standingOf;
/** All the culture of `player`'s cities. */
const empireCulture = (player, game) => game.cities
    .getByPlayer(player)
    .filter((city) => !city.destroyed())
    .reduce((total, city) => { var _a, _b; return total + ((_b = (_a = game.extension(CultureStore_1.cultureStores).getByCity(city)) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : 0); }, 0);
exports.empireCulture = empireCulture;
exports.default = exports.standingOf;
//# sourceMappingURL=standing.js.map