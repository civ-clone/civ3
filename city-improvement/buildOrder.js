"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildItems = void 0;
const buildingTable_1 = require("./buildingTable");
/** Every building but the Wonders, in the rules' order, which a city's build list keeps. */
exports.buildItems = buildingTable_1.default.map(({ building }) => building);
exports.default = exports.buildItems;
//# sourceMappingURL=buildOrder.js.map