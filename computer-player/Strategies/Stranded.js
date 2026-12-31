"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Stranded = exports.STRANDED_FOR = void 0;
const StrategyNote_1 = require("@civ-clone/core-strategy/StrategyNote");
const unitUpkeep_1 = require("../../treasury/lib/unitUpkeep");
const BeforeTurn_1 = require("@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn");
const CitySite_1 = require("@civ-clone/base-strategy-ai/Rules/CitySite");
const Colony_1 = require("../../colonies/Colony");
const Actions_1 = require("../../unit/Actions");
const TileImprovements_1 = require("../../world/TileImprovements");
const FoundsCities_1 = require("@civ-clone/base-unit-trait-founds-cities/FoundsCities");
const Types_1 = require("../../unit/Types");
const Stowed_1 = require("@civ-clone/base-unit-action-embark/Busy/Stowed");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const Structure_1 = require("../../structures/Structure");
const isHuman_1 = require("../../difficulty/isHuman");
const outOfDate_1 = require("../lib/outOfDate");
const orders_1 = require("../lib/orders");
const unitTable_1 = require("../../unit/unitTable");
/** How many turns a unit stays where it is before its player takes it to be stranded. */
exports.STRANDED_FOR = 20;
/**
 * What a computer player lets go of: Settlers that go nowhere, but for those in a port with somewhere left to sail to;
 *  and what it pays for of its out-of-date units (Scouts too) left out in the open. A ship put them ashore where
 *  another's borders came to be, as a rule, and none will come back for them.
 */
class Stranded extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        this._game = game;
    }
    handles(action) {
        return (action instanceof BeforeTurn_1.default &&
            !(0, isHuman_1.default)(action.player(), this._game.clients));
    }
    attempt(action) {
        var _a, _b;
        const { cities, strategyNotes, turn, units } = this._game, player = action.player();
        // Those with nowhere to live have only these.
        if (cities.getByPlayer(player).length === 0) {
            return false;
        }
        const key = (0, StrategyNote_1.generateKey)('civ3-computer-player:stranded', player), before = new Map(((_b = (_a = strategyNotes.getByKey(key)) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : []).map((wait) => [
            wait.unit,
            wait,
        ])), waits = units
            .getByPlayer(player)
            .filter((unit) => this.mayBeStranded(unit))
            .map((unit) => {
            const wait = before.get(unit);
            return (wait === null || wait === void 0 ? void 0 : wait.tile) === unit.tile()
                ? wait
                : { since: turn.value(), tile: unit.tile(), unit };
        }), left = waits.filter(({ since, unit }) => !(turn.value() - since >= exports.STRANDED_FOR &&
            // Asked for each, as every one that goes is one fewer to pay for.
            (unit.hasTrait(FoundsCities_1.default)
                ? !this.mayYetSail(unit)
                : (0, unitUpkeep_1.unitGold)((0, unitUpkeep_1.unitUpkeep)(player, this._game)) > 0) &&
            (0, orders_1.order)(unit, unit.tile(), Actions_1.Disband)));
        strategyNotes.replace(new StrategyNote_1.default(key, left));
        return left.length < waits.length;
    }
    mayBeStranded(unit) {
        return (!unit.destroyed() &&
            !(unit.busy() instanceof Stowed_1.default) &&
            (unit.hasTrait(FoundsCities_1.default) || this.isLeftOut(unit)));
    }
    /** Whether `unit` is in a port, where a ship may be on its way or being built, with a place to settle left somewhere. */
    mayYetSail(unit) {
        const { cities, playerWorlds, rules } = this._game, player = unit.player(), tile = unit.tile();
        return (cities.getByTile(tile) !== null &&
            tile.getNeighbours().some((near) => near.isWater()) &&
            playerWorlds
                .getByPlayer(player)
                .entries()
                .some((known) => known.isLand() &&
                (0, CitySite_1.citySiteWorth)(rules, player, known.tile()) !== null));
    }
    /** Whether `unit` is out of date and outside a city, on a tile with nothing of its player's to hold. */
    isLeftOut(unit) {
        var _a, _b;
        const { cities, playerResearch, tileImprovements } = this._game, tile = unit.tile();
        return (unit instanceof Types_1.Land &&
            cities.getByTile(tile) === null &&
            // Artillery does its work from where it stands.
            !((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.bombard) === null || _b === void 0 ? void 0 : _b.range) &&
            (0, outOfDate_1.default)(unit, { playerResearch }) &&
            !tileImprovements
                .getByTile(tile)
                .some((improvement) => [Colony_1.default, TileImprovements_1.Fortress, Structure_1.default].some((Type) => improvement instanceof Type)));
    }
}
exports.Stranded = Stranded;
exports.default = Stranded;
//# sourceMappingURL=Stranded.js.map