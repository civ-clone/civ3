"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StartAgeOfScience = void 0;
const AgeOfScience_1 = require("../AgeOfScience");
const Action_1 = require("@civ-clone/core-unit/Action");
/** A scientific leader starts an age of science for their people. */
class StartAgeOfScience extends Action_1.default {
    constructor(from, to, unit, game) {
        super(from, to, unit, game.rules);
        this._game = game;
    }
    // `Action.forUnit` would leave out the game.
    forUnit(unit) {
        return new StartAgeOfScience(this.from(), this.to(), unit, this._game);
    }
    perform() {
        this._game
            .extension(AgeOfScience_1.agesOfScience)
            .register(new AgeOfScience_1.default(this.unit().player()));
        this.unit().destroy();
    }
}
exports.StartAgeOfScience = StartAgeOfScience;
exports.default = StartAgeOfScience;
//# sourceMappingURL=StartAgeOfScience.js.map