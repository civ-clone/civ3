"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.describedRequirements = exports.buildRequirements = void 0;
const Requirements_1 = require("../city-improvement/Requirements");
const smallWonderTable_1 = require("./smallWonderTable");
const wonderTable_1 = require("./wonderTable");
const wonders = [...wonderTable_1.wonderTable, ...smallWonderTable_1.smallWonderTable];
/** What each Wonder needs, as the entries its build rules are made from. */
exports.buildRequirements = (0, Requirements_1.requirementsOf)(wonders, 'civ3-wonder');
/** What the Civilopedia is told of the rules written by hand. */
exports.describedRequirements = (0, Requirements_1.describedRequirementsOf)(wonders, 'civ3-wonder');
exports.default = exports.buildRequirements;
//# sourceMappingURL=Requirements.js.map