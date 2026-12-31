"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.totalOf = exports.countOf = exports.specialistTable = void 0;
const Specialists_1 = require("../Specialists");
const Yields_1 = require("../Yields");
const Advances_1 = require("../../science/Advances");
/** Every kind of specialist, in the order a player goes through them. The first is what a citizen taken off a tile becomes. */
exports.specialistTable = [
    { specialist: Specialists_1.Entertainer, gives: [Yields_1.Luxuries, 1] },
    { specialist: Specialists_1.TaxCollector, gives: [Yields_1.Gold, 2] },
    { specialist: Specialists_1.Scientist, gives: [Yields_1.Research, 3] },
    { specialist: Specialists_1.Policeman, advance: Advances_1.Nationalism, recovers: 1 },
    { specialist: Specialists_1.CivilEngineer, advance: Advances_1.ReplaceableParts, builds: 2 },
];
/** How many of `city`'s specialists are of a kind. */
const countOf = (city, SpecialistType, { specialists }) => specialists
    .getByCity(city)
    .filter((specialist) => specialist instanceof SpecialistType).length;
exports.countOf = countOf;
/** What `city`'s specialists add up to in `what`. */
const totalOf = (city, what, game) => exports.specialistTable.reduce((total, entry) => entry[what] === undefined
    ? total
    : total + entry[what] * (0, exports.countOf)(city, entry.specialist, game), 0);
exports.totalOf = totalOf;
//# sourceMappingURL=specialists.js.map