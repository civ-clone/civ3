"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Bombardment = void 0;
const targets_1 = require("../../bombard/lib/targets");
const aircraft_1 = require("../../bombard/lib/aircraft");
const AirSuperiority_1 = require("../../bombard/AirSuperiority");
const Bombard_1 = require("../../bombard/Bombard");
const Rebase_1 = require("../../bombard/Rebase");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const bases_1 = require("../../bombard/lib/bases");
const sight_1 = require("../../bombard/lib/sight");
const enemies_1 = require("../../bombard/lib/enemies");
const isUnitAction_1 = require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction");
const unitTable_1 = require("../../unit/unitTable");
/** How much a computer player wants to hit each kind of target. */
const worth = {
    unit: 4,
    building: 2,
    citizen: 2,
    improvement: 1,
};
/** What a computer player does with what bombards: fires on the best target it sees in reach, and else, with an aircraft,
 *  bases it where the war is, or keeps it ready to meet the enemy's. */
class Bombardment extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        this._game = game;
    }
    handles(action) {
        return (0, isUnitAction_1.default)(action) && (0, aircraft_1.bombardRange)(action.value()) > 0;
    }
    attempt(action) {
        const unit = action.value(), game = this._game, strength = (0, unitTable_1.unitEntry)(unit).bombard.strength, seen = (0, sight_1.default)(unit.player(), game), scoreOf = (tile) => Math.max(...(0, targets_1.targetsOn)(unit, tile, game).map(([target]) => worth[target.kind] * (0, targets_1.hitChance)(strength, target.defence))), [target] = (0, targets_1.bombardTargets)(unit, game, (tile) => seen.has(tile))
            .map((tile) => [tile, scoreOf(tile)])
            .sort(([, a], [, b]) => b - a);
        if (target !== undefined && this.order(unit, target[0], Bombard_1.default)) {
            return true;
        }
        if (!(0, aircraft_1.isAircraft)(unit)) {
            return false;
        }
        const base = this.nearerBase(unit);
        return ((base !== null && this.order(unit, base, Rebase_1.default)) ||
            this.order(unit, unit.tile(), AirSuperiority_1.default));
    }
    /** The base from which `unit` would reach a city of an enemy's, if it reaches none from where it is. */
    nearerBase(unit) {
        const game = this._game, cities = game.cities
            .filter((city) => !city.destroyed() && (0, enemies_1.default)(unit.player(), city.player(), game))
            .map((city) => city.tile()), nearest = (tile) => Math.min(...cities.map((city) => tile.distanceFrom(city)), Infinity), now = nearest(unit.tile());
        if (cities.length === 0 || now <= (0, aircraft_1.bombardRange)(unit)) {
            return null;
        }
        const [best] = (0, bases_1.basesFor)(unit, game)
            .map((tile) => [tile, nearest(tile)])
            .sort(([, a], [, b]) => a - b);
        return best !== undefined && best[1] < now ? best[0] : null;
    }
    order(unit, to, Type) {
        const action = unit
            .actions(to)
            .find((candidate) => candidate instanceof Type);
        if (action === undefined) {
            return false;
        }
        unit.action(action);
        return true;
    }
}
exports.Bombardment = Bombardment;
exports.default = Bombardment;
//# sourceMappingURL=Bombardment.js.map