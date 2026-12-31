"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NuclearWeapons = exports.WORTH_A_MISSILE = void 0;
const NuclearAttack_1 = require("@civ-clone/base-unit-action-nuclear-attack/NuclearAttack");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const holds_1 = require("@civ-clone/library-diplomacy/lib/holds");
const isUnitAction_1 = require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction");
const nuclear_1 = require("../../bombard/lib/nuclear");
const steps_1 = require("../../unit/lib/steps");
/** The least people a city must have to be worth one. */
exports.WORTH_A_MISSILE = 5;
/**
 * What a computer player does with a nuclear weapon: sends it at the biggest city in reach of an enemy that has such
 *  weapons too, or that has wronged it, away from its own cities and units. With no such city, it keeps it.
 */
class NuclearWeapons extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        this._game = game;
    }
    handles(action) {
        return (0, isUnitAction_1.default)(action) && (0, nuclear_1.nuclearRange)(action.value()) > 0;
    }
    attempt(action) {
        const unit = action.value(), game = this._game, player = unit.player(), own = [
            ...game.cities.getByPlayer(player),
            ...game.units.getByPlayer(player),
        ]
            .filter((item) => item !== unit && !item.destroyed())
            .map((item) => item.tile()), worth = (tile) => {
            const city = game.cities.getByTile(tile);
            return city === null ||
                !this.wouldStrike(player, city.player()) ||
                own.some((tileOfOwn) => (0, steps_1.default)(tileOfOwn, tile) <= 1)
                ? 0
                : this.sizeOf(city) * (1 - (0, nuclear_1.stoppedChance)(unit, tile, game));
        }, [target] = (0, nuclear_1.nuclearTargets)(unit, game)
            .map((tile) => [tile, worth(tile)])
            .filter(([, value]) => value > 0)
            .sort(([, a], [, b]) => b - a), strike = target &&
            unit
                .actions(target[0])
                .find((candidate) => candidate instanceof NuclearAttack_1.default);
        if (!strike) {
            return false;
        }
        unit.action(strike);
        return true;
    }
    sizeOf(city) {
        const size = this._game.cityGrowth.getByCity(city).size();
        return size < exports.WORTH_A_MISSILE ? 0 : size;
    }
    wouldStrike(player, enemy) {
        return ((0, holds_1.hasVendetta)(player, enemy, this._game.interactions) ||
            this._game.units
                .getByPlayer(enemy)
                .some((unit) => !unit.destroyed() && (0, nuclear_1.nuclearRange)(unit) > 0));
    }
}
exports.NuclearWeapons = NuclearWeapons;
exports.default = NuclearWeapons;
//# sourceMappingURL=NuclearWeapons.js.map