"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Razed = void 0;
/** Why a city is no more: whoever took it had no use for it. */
class Razed {
    constructor(by, loser) {
        this._by = by;
        this._loser = loser;
    }
    by() {
        return this._by;
    }
    /** Whose city it was. */
    loser() {
        return this._loser;
    }
}
exports.Razed = Razed;
exports.default = Razed;
//# sourceMappingURL=Razed.js.map