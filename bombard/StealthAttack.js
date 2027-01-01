"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StealthAttack = void 0;
const stealth_1 = require("./lib/stealth");
const Actions_1 = require("@civ-clone/library-unit/Actions");
/** Attacks the one of a stack that is picked, rather than whoever would defend it best. */
class StealthAttack extends Actions_1.Attack {
    constructor(from, to, unit, game) {
        super(from, to, unit, game.rules, game.units, game.rng);
        this._game = game;
    }
    forUnit(unit) {
        return new StealthAttack(this.from(), this.to(), unit, this._game);
    }
    targets() {
        return (0, stealth_1.stealthTargets)(this.unit(), this.to(), this._game);
    }
    /** `choice` is the name of the type of unit to attack. */
    perform(choice) {
        (0, stealth_1.aiming)(this.unit(), (0, stealth_1.pickTarget)(this.targets(), choice), () => super.perform());
    }
}
exports.StealthAttack = StealthAttack;
StealthAttack.transient = [...Actions_1.Attack.transient, '_game'];
exports.default = StealthAttack;
//# sourceMappingURL=StealthAttack.js.map