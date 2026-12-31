"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Rebase = void 0;
const TransportRegistry_1 = require("@civ-clone/core-unit-transport/TransportRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Action_1 = require("@civ-clone/core-unit/Action");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const Stowed_1 = require("@civ-clone/base-unit-action-embark/Busy/Stowed");
/** Flies an aircraft to another of its player's cities, or to a ship that carries aircraft (`carrier`), for the turn. */
class Rebase extends Action_1.default {
    constructor(from, to, unit, ruleRegistry = RuleRegistry_1.instance, carrier = null, transportRegistry = TransportRegistry_1.instance) {
        super(from, to, unit, ruleRegistry);
        this._carrier = carrier;
        this._transportRegistry = transportRegistry;
    }
    perform() {
        const unit = this.unit();
        if (this._transportRegistry.hasUnit(unit)) {
            this._transportRegistry.getByUnit(unit).transport().unload(unit);
        }
        unit.setBusy();
        unit.setTile(this.to());
        if (this._carrier !== null) {
            this._carrier.stow(unit, this.from());
            unit.setBusy(new Stowed_1.default());
        }
        unit.moves().set(0);
        unit.setActive(false);
        this.ruleRegistry().process(Moved_1.default, unit, this);
    }
}
exports.Rebase = Rebase;
Rebase.transient = ['_carrier', '_transportRegistry'];
exports.default = Rebase;
//# sourceMappingURL=Rebase.js.map