"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JoinArmy = void 0;
const Action_1 = require("@civ-clone/core-unit/Action");
const army_1 = require("../../unit/lib/army");
/** A unit becomes one of an army on its tile, for good. */
class JoinArmy extends Action_1.default {
    constructor(from, to, unit, army, game) {
        super(from, to, unit, game.rules);
        this._army = army;
        this._game = game;
    }
    // `Action.forUnit` would leave out the army.
    forUnit(unit) {
        return new JoinArmy(this.from(), this.to(), unit, this._army, this._game);
    }
    army() {
        return this._army;
    }
    perform() {
        (0, army_1.join)(this.unit(), this._army, this._game);
    }
}
exports.JoinArmy = JoinArmy;
exports.default = JoinArmy;
//# sourceMappingURL=JoinArmy.js.map