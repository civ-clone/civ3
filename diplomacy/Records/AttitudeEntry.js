"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttitudeEntry = void 0;
const RelationRecord_1 = require("@civ-clone/core-diplomacy/Records/RelationRecord");
/**
 * One thing `holder` remembers of `toward`, and how much it counts for: below 0 for them, above it against. There's one
 *  for each cause (`lib/attitude`), which grows as it happens again.
 */
class AttitudeEntry extends RelationRecord_1.default {
    constructor(holder, toward, cause, value, ...args) {
        super(holder, toward, ...args);
        this._cause = cause;
        this._holder = holder;
        this._toward = toward;
        this._value = value;
        this.addKey('cause', 'holder', 'toward', 'value');
    }
    cause() {
        return this._cause;
    }
    holder() {
        return this._holder;
    }
    setValue(value) {
        this._value = value;
    }
    toward() {
        return this._toward;
    }
    value() {
        return this._value;
    }
}
exports.AttitudeEntry = AttitudeEntry;
exports.default = AttitudeEntry;
//# sourceMappingURL=AttitudeEntry.js.map