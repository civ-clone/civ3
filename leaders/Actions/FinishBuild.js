"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinishBuild = void 0;
const buy_1 = require("@civ-clone/base-treasury/lib/buy");
const Units_1 = require("../../unit/Units");
const Wonder_1 = require("@civ-clone/core-wonder/Wonder");
const handed_1 = require("../../city-orders/lib/handed");
const Action_1 = require("@civ-clone/core-unit/Action");
const Yields_1 = require("../../world/Yields");
/** A great leader sees to it that what the city they are in builds is finished by its next turn. */
class FinishBuild extends Action_1.default {
    constructor(from, to, unit, cityBuild, game) {
        super(from, to, unit, game.rules);
        this._cityBuild = cityBuild;
        this._game = game;
    }
    // `Action.forUnit` would put the `RuleRegistry` where the `CityBuild` goes.
    forUnit(unit) {
        return new FinishBuild(this.from(), this.to(), unit, this._cityBuild, this._game);
    }
    perform() {
        const shields = this._cityBuild.remaining();
        // Only a scientific leader's go to a Great Wonder.
        if (!(this.unit() instanceof Units_1.ScientificLeader)) {
            (0, handed_1.noteHanded)(this._cityBuild, shields, this._game);
        }
        else if ((0, buy_1.isBuying)(this._cityBuild, Wonder_1.default)) {
            // What others gave is lost to it already.
            (0, handed_1.forgetHanded)(this._cityBuild, this._game);
        }
        this._cityBuild.add(new Yields_1.Production(shields, this.unit().constructor.name));
        this.unit().destroy();
    }
}
exports.FinishBuild = FinishBuild;
exports.default = FinishBuild;
//# sourceMappingURL=FinishBuild.js.map