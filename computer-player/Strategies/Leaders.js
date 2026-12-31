"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Leaders = void 0;
const Units_1 = require("../../unit/Units");
const Actions_1 = require("../../leaders/Actions");
const Actions_2 = require("../../unit/Actions");
const army_1 = require("../../unit/lib/army");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const isUnitAction_1 = require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction");
const unitTable_1 = require("../../unit/unitTable");
/** How many shields a great leader is worth spending on, at the least. */
const WORTH_FINISHING = 60;
/** How far a unit comes to join an army, and how strong it must be, as a part of the strongest its player has. */
const JOINS_FROM = 10;
const STRONG_ENOUGH = 0.6;
/**
 * What a computer player does with its great leaders and armies: takes a military leader to a city and makes an army of them,
 *  fills it with the best it has near, and only then lets it go to war; and puts a scientific one to work at once.
 */
class Leaders extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        this._game = game;
    }
    handles(action) {
        if (!(0, isUnitAction_1.default)(action)) {
            return false;
        }
        const unit = action.value();
        return (unit instanceof Units_1.MilitaryLeader ||
            unit instanceof Units_1.ScientificLeader ||
            unit instanceof Units_1.ArmyUnit ||
            ((0, army_1.joinsArmies)(unit) && this.waiting(unit).length > 0));
    }
    attempt(action) {
        const unit = action.value();
        if (unit instanceof Units_1.MilitaryLeader || unit instanceof Units_1.ScientificLeader) {
            return this.lead(unit);
        }
        if (unit instanceof Units_1.ArmyUnit) {
            // It stays where it was made until it is full: with nobody in it, it couldn't fight at all.
            return this.isWaiting(unit) && this.order(unit, unit.tile(), Actions_2.NoOrders);
        }
        return this.enlist(unit);
    }
    lead(leader) {
        const game = this._game, here = leader.tile(), city = game.cities.getByTile(here);
        if (city === null || city.player() !== leader.player()) {
            return this.goToCity(leader);
        }
        if (this.order(leader, here, Actions_1.FormArmy)) {
            return true;
        }
        const remaining = game.cityBuilds.getByCity(city).remaining();
        return ((remaining >= WORTH_FINISHING && this.order(leader, here, Actions_1.FinishBuild)) ||
            this.order(leader, here, Actions_1.StartAgeOfScience) ||
            this.order(leader, here, Actions_2.NoOrders));
    }
    goToCity(leader) {
        return this._game.cities
            .getByPlayer(leader.player())
            .filter((city) => !city.destroyed())
            .map((city) => [
            city.tile(),
            city.tile().distanceFrom(leader.tile()),
        ])
            .sort(([, a], [, b]) => a - b)
            .slice(0, 3)
            .some(([tile]) => this.goTo(leader, tile));
    }
    /** Whether `army` is in a city with room left in it. */
    isWaiting(army) {
        var _a;
        return (((_a = this._game.cities.getByTile(army.tile())) === null || _a === void 0 ? void 0 : _a.player()) === army.player() &&
            (0, army_1.roomIn)(army, this._game) > 0);
    }
    /** The armies near `unit` that wait for more, the one with the most in it first. */
    waiting(unit) {
        return (0, army_1.armiesOf)(unit.player(), this._game)
            .filter((army) => army.tile().distanceFrom(unit.tile()) <= JOINS_FROM &&
            this.isWaiting(army))
            .sort((a, b) => (0, army_1.membersOf)(b, this._game).length - (0, army_1.membersOf)(a, this._game).length);
    }
    enlist(unit) {
        const { attack, defence } = (0, unitTable_1.unitEntry)(unit), own = this._game.units.getByPlayer(unit.player()), strongest = Math.max(...own
            .filter(army_1.joinsArmies)
            .map((other) => (0, unitTable_1.unitEntry)(other).attack));
        if (attack < defence ||
            attack < strongest * STRONG_ENOUGH ||
            unit.damage() > 0 ||
            this.isLastInCity(unit)) {
            return false;
        }
        return this.waiting(unit).some((army) => army.tile() === unit.tile()
            ? this.order(unit, unit.tile(), Actions_1.JoinArmy)
            : this.goTo(unit, army.tile()));
    }
    /** Whether nobody but armies and `unit` would be left to hold the city it is in. */
    isLastInCity(unit) {
        return (this._game.cities.getByTile(unit.tile()) !== null &&
            !this._game.units
                .getByTile(unit.tile())
                .some((other) => { var _a, _b; return other !== unit && ((_b = (_a = (0, unitTable_1.unitEntry)(other)) === null || _a === void 0 ? void 0 : _a.defence) !== null && _b !== void 0 ? _b : 0) > 0; }));
    }
    order(unit, to, Type) {
        const action = unit
            .actions(to)
            .find((candidate) => candidate instanceof Type);
        if (action === undefined) {
            return false;
        }
        const before = this.stateOf(unit);
        unit.action(action);
        // One that did nothing would be given again and again.
        return this.stateOf(unit).some((value, index) => value !== before[index]);
    }
    /** Sends `unit` to `to`. Nobody is offered a journey to the next tile, only the step. */
    goTo(unit, to) {
        return this.order(unit, to, unit.tile().isNeighbourOf(to) ? Actions_2.Move : Actions_2.GoTo);
    }
    stateOf(unit) {
        return [
            unit.tile(),
            unit.moves().value(),
            unit.active(),
            unit.busy(),
            unit.destroyed(),
        ];
    }
}
exports.Leaders = Leaders;
exports.default = Leaders;
//# sourceMappingURL=Leaders.js.map