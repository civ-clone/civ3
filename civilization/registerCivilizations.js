"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerCivilizations = void 0;
const CivilizationRegistry_1 = require("@civ-clone/core-civilization/CivilizationRegistry");
const civilizationTable_1 = require("./civilizationTable");
const registerCivilizations = (civilizationRegistry = CivilizationRegistry_1.instance) => civilizationRegistry.register(...civilizationTable_1.civilizationTable.map(({ civilization }) => civilization));
exports.registerCivilizations = registerCivilizations;
exports.default = exports.registerCivilizations;
//# sourceMappingURL=registerCivilizations.js.map