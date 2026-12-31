"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HurryWithCitizens = void 0;
const PlayerAction_1 = require("@civ-clone/core-player/PlayerAction");
/** Finishing what a city builds by spending `citizens` of its people. */
class HurryWithCitizens extends PlayerAction_1.default {
    constructor(player, city, citizens) {
        super(player, city);
        this._citizens = citizens;
        this.addKey('citizens');
    }
    citizens() {
        return this._citizens;
    }
}
exports.HurryWithCitizens = HurryWithCitizens;
exports.default = HurryWithCitizens;
//# sourceMappingURL=HurryWithCitizens.js.map