"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiplomatAudience = void 0;
const Interaction_1 = require("@civ-clone/core-diplomacy/Interaction");
class DiplomatAudience extends Interaction_1.default {
    constructor(host, asker, negotiation, ...args) {
        super(host, asker, ...args);
        this._negotiation = negotiation;
        this.addKey('negotiation');
    }
    negotiation() {
        return this._negotiation;
    }
}
exports.DiplomatAudience = DiplomatAudience;
exports.default = DiplomatAudience;
//# sourceMappingURL=DiplomatAudience.js.map