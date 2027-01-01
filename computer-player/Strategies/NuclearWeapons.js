"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NuclearWeapons = exports.WORTH_A_MISSILE = void 0;
const Actions_1 = require("../../unit/Actions");
const NuclearAttack_1 = require("@civ-clone/base-unit-action-nuclear-attack/NuclearAttack");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const holds_1 = require("@civ-clone/library-diplomacy/lib/holds");
const isUnitAction_1 = require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction");
const nuclear_1 = require("../../bombard/lib/nuclear");
const enemies_1 = require("../../bombard/lib/enemies");
const steps_1 = require("../../unit/lib/steps");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
/** The least people a city must have to be worth one. */
exports.WORTH_A_MISSILE = 5;
/**
 * What a computer player does with a nuclear weapon: sends it at the biggest city in reach of an enemy that has such
 *  weapons too, or that has wronged it, where nothing of its own or of anybody it isn't at war with is caught in the blast.
 *  With no such city, it keeps it where it is: whatever else moves units would send it at the first enemy beside it.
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
        const unit = action.value(), game = this._game, player = unit.player(), spared = [...game.cities.entries(), ...game.units.entries()]
            .filter((item) => item !== unit &&
            !item.destroyed() &&
            !(0, enemies_1.default)(player, item.player(), game) &&
            // Not for a submarine nobody has found.
            (!(item instanceof Unit_1.default) || (0, seen_1.isSeenBy)(item, player, game.rules)))
            .map((item) => item.tile()), worth = (tile) => {
            const city = game.cities.getByTile(tile);
            return city === null ||
                !this.wouldStrike(player, city.player()) ||
                spared.some((other) => (0, steps_1.default)(other, tile) <= 1)
                ? 0
                : this.sizeOf(city) * (1 - (0, nuclear_1.stoppedChance)(unit, tile, game));
        }, [target] = (0, nuclear_1.nuclearTargets)(unit, game)
            .map((tile) => [tile, worth(tile)])
            .filter(([, value]) => value > 0)
            .sort(([, a], [, b]) => b - a), strike = target &&
            unit
                .actions(target[0])
                .find((candidate) => candidate instanceof NuclearAttack_1.default);
        if (strike) {
            unit.action(strike);
            return true;
        }
        unit.action(new Actions_1.NoOrders(unit.tile(), unit.tile(), unit, this.ruleRegistry()));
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