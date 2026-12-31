"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DraftCitizen = void 0;
const PlayerAction_1 = require("@civ-clone/core-player/PlayerAction");
/** Making a conscript, a `unit`, of one of a city's people. */
class DraftCitizen extends PlayerAction_1.default {
    constructor(player, city, unit) {
        super(player, city);
        this._unit = unit;
        this.addKey('unit');
    }
    unit() {
        return this._unit;
    }
}
exports.DraftCitizen = DraftCitizen;
exports.default = DraftCitizen;
//# sourceMappingURL=DraftCitizen.js.map