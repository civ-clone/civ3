"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OnePartLayout = void 0;
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Layout_1 = require("@civ-clone/core-spaceship/Layout");
const Slot_1 = require("@civ-clone/core-spaceship/Slot");
const partTable_1 = require("./partTable");
const WIDTH = 5;
/** A place for one of each part. */
class OnePartLayout extends Layout_1.default {
    constructor(ruleRegistry = RuleRegistry_1.instance) {
        super(Math.ceil(partTable_1.default.length / WIDTH), WIDTH, partTable_1.default.map(({ part }, index) => new Slot_1.default(index % WIDTH, Math.floor(index / WIDTH), 1, 1, [part])), ruleRegistry);
    }
}
exports.OnePartLayout = OnePartLayout;
exports.default = OnePartLayout;
//# sourceMappingURL=OnePartLayout.js.map