"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resistanceTo = exports.appealTo = void 0;
const Governments_1 = require("../Governments");
/** The order each row and column below is in: the rules file's. */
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
/** How well each government's propaganda goes down with the people of each, in percent. */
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
/** How much readier the people of each are to resist each that takes their city, in percent. */
const resistance = [
    [0, 5, 5, 5, 5, 5, 0, 0],
    [-5, 0, 5, 5, 5, 5, 0, 0],
    [-5, -5, 0, 5, 5, 5, 0, 0],
    [-5, -5, -5, 0, -5, 5, 0, 0],
    [-5, -5, 5, 5, 0, 5, 0, 0],
    [-5, -5, -5, 5, -5, 0, 0, 0],
    [-5, -5, 0, -10, -5, -5, 0, 0],
    [-5, -5, 5, 5, 0, 0, 5, 0],
];
const between = (relations) => (ours, theirs) => { var _a, _b; return (_b = (_a = relations[governments.indexOf(ours)]) === null || _a === void 0 ? void 0 : _a[governments.indexOf(theirs)]) !== null && _b !== void 0 ? _b : 0; };
/** What our government, `ours`, adds to the chance that our propaganda wins over people used to `theirs`. */
exports.appealTo = between(appeal);
/** What our government, `ours`, adds to the chance that people used to `theirs` resist us. */
exports.resistanceTo = between(resistance);
//# sourceMappingURL=relations.js.map