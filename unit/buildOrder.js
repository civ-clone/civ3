"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildItems = void 0;
const unitTable_1 = require("./unitTable");
/** Every unit a city can build, in the order a city's list has them: the rules' own. */
exports.buildItems = unitTable_1.unitTable
    .filter(({ madeByWonder }) => !madeByWonder)
    .map(({ unit }) => unit);
exports.default = exports.buildItems;
//# sourceMappingURL=buildOrder.js.map