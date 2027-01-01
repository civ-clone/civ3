"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ToldToLeave = void 0;
const RelationRecord_1 = require("@civ-clone/core-diplomacy/Records/RelationRecord");
/**
 * `holder` has told `trespasser` to get their units off its land: asked at first, and then, if it's `isOrder`, to leave or
 *  fight. An order to a person waits for their turn to be answered.
 */
class ToldToLeave extends RelationRecord_1.default {
    constructor(holder, trespasser, isOrder, ...args) {
        super(holder, trespasser, ...args);
        this._holder = holder;
        this._isOrder = isOrder;
        this._trespasser = trespasser;
        this.addKey('holder', 'isOrder', 'trespasser');
    }
    holder() {
        return this._holder;
    }
    /** Whether it's an order they have yet to answer. */
    isOrder() {
        return this._isOrder;
    }
    setOrder(isOrder) {
        this._isOrder = isOrder;
    }
    trespasser() {
        return this._trespasser;
    }
    value() {
        return 1;
    }
}
exports.ToldToLeave = ToldToLeave;
exports.default = ToldToLeave;
//# sourceMappingURL=ToldToLeave.js.map