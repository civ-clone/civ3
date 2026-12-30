"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.wonderHistory = exports.wonderStatus = exports.everBuilt = void 0;
const wonderHistory_1 = require("@civ-clone/base-wonder/lib/wonderHistory");
Object.defineProperty(exports, "everBuilt", { enumerable: true, get: function () { return wonderHistory_1.everBuilt; } });
Object.defineProperty(exports, "wonderStatus", { enumerable: true, get: function () { return wonderHistory_1.wonderStatus; } });
const wonderTable_1 = require("../wonderTable");
/** Every Great Wonder ever built, standing or lost, in the rules' order. */
const wonderHistory = (wonderRegistry, cityImprovementRegistry) => (0, wonderHistory_1.wonderHistory)(wonderTable_1.wonderTable.map(({ building }) => building), wonderRegistry, cityImprovementRegistry);
exports.wonderHistory = wonderHistory;
exports.default = exports.wonderHistory;
//# sourceMappingURL=wonderHistory.js.map