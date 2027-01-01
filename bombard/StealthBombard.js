"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StealthBombard = void 0;
const stealth_1 = require("./lib/stealth");
const Bombard_1 = require("./Bombard");
/** Bombs the one of a stack that is picked, and nobody else. */
class StealthBombard extends Bombard_1.default {
    constructor(from, to, unit, game) {
        super(from, to, unit, game.rules);
        this._game = game;
    }
    forUnit(unit) {
        return new StealthBombard(this.from(), this.to(), unit, this._game);
    }
    targets() {
        return (0, stealth_1.stealthTargets)(this.unit(), this.to(), this._game);
    }
    /** `choice` is the name of the type of unit to aim at. */
    perform(choice) {
        (0, stealth_1.aiming)(this.unit(), (0, stealth_1.pickTarget)(this.targets(), choice), () => super.perform());
    }
}
exports.StealthBombard = StealthBombard;
StealthBombard.transient = ['_game'];
exports.default = StealthBombard;
//# sourceMappingURL=StealthBombard.js.map