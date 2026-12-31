"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlantedSpy = void 0;
const RelationRecord_1 = require("@civ-clone/core-diplomacy/Records/RelationRecord");
/** `holder` has a spy in `host`'s capital, until it is caught or exposed. */
class PlantedSpy extends RelationRecord_1.default {
    constructor(holder, host, ...args) {
        super(holder, host, ...args);
    }
    holder() {
        return this.players()[0];
    }
    host() {
        return this.players()[1];
    }
    value() {
        return 1;
    }
}
exports.PlantedSpy = PlantedSpy;
exports.default = PlantedSpy;
//# sourceMappingURL=PlantedSpy.js.map