"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resisting = void 0;
const Foreigners_1 = require("../Foreigners");
/** How many of a city's people resist those who took it: they neither work, eat nor take sides. */
const resisting = (city, game) => game
    .extension(Foreigners_1.foreigners)
    .getByCity(city)
    .reduce((total, entry) => total + entry.resisting(), 0);
exports.resisting = resisting;
exports.default = exports.resisting;
//# sourceMappingURL=resisting.js.map