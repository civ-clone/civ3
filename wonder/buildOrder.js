"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildItems = void 0;
const smallWonderTable_1 = require("./smallWonderTable");
const wonderTable_1 = require("./wonderTable");
/** Every Great Wonder and then every small Wonder, in the rules' order, which a city's build list keeps. */
exports.buildItems = [...wonderTable_1.default, ...smallWonderTable_1.default].map(({ building }) => building);
exports.default = exports.buildItems;
//# sourceMappingURL=buildOrder.js.map