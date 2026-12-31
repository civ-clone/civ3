"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Stranded = exports.STRANDED_FOR = void 0;
const unitUpkeep_1 = require("../../treasury/lib/unitUpkeep");
const BeforeTurn_1 = require("@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn");
const Colony_1 = require("../../colonies/Colony");
const Actions_1 = require("../../unit/Actions");
const FoundsCities_1 = require("@civ-clone/base-unit-trait-founds-cities/FoundsCities");
const Types_1 = require("../../unit/Types");
const Stowed_1 = require("@civ-clone/base-unit-action-embark/Busy/Stowed");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const Structure_1 = require("../../structures/Structure");
const isHuman_1 = require("../../difficulty/isHuman");
const outOfDate_1 = require("../lib/outOfDate");
const orders_1 = require("../lib/orders");
/** How many turns a unit stays where it is before its player takes it to be stranded. */
exports.STRANDED_FOR = 20;
/**
 * What a computer player lets go of: Settlers that have found nowhere to settle and no city to join, and fighters it pays
 *  for that better ones have replaced, left out in the open. A ship put them ashore where another's borders came to be,
 *  as a rule, and none will come back for them.
 */
class Stranded extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        // Not saved: after a game is loaded they are given as long again.
        this._since = new WeakMap();
        this._game = game;
    }
    handles(action) {
        return (action instanceof BeforeTurn_1.default &&
            !(0, isHuman_1.default)(action.player(), this._game.clients));
    }
    attempt(action) {
        const player = action.player();
        return (this._game.units
            .getByPlayer(player)
            .filter((unit) => this.isStranded(unit))
            // Asked for each, as every one that goes is one fewer to pay for.
            .filter((unit) => (unit.hasTrait(FoundsCities_1.default) || this.pays(player)) &&
            (0, orders_1.order)(unit, unit.tile(), Actions_1.Disband)).length > 0);
    }
    pays(player) {
        return (0, unitUpkeep_1.unitGold)((0, unitUpkeep_1.unitUpkeep)(player, this._game)) > 0;
    }
    isStranded(unit) {
        const turn = this._game.turn.value(), tile = unit.tile(), known = this._since.get(unit);
        if (unit.destroyed() ||
            unit.busy() instanceof Stowed_1.default ||
            !(unit.hasTrait(FoundsCities_1.default) || this.isLeftOut(unit))) {
            this._since.delete(unit);
            return false;
        }
        if (known === undefined || known[0] !== tile) {
            this._since.set(unit, [tile, turn]);
            return false;
        }
        return turn - known[1] >= exports.STRANDED_FOR;
    }
    /** Whether `unit` is an out-of-date fighter outside a city, on a tile with nothing of its player's to guard. */
    isLeftOut(unit) {
        const { cities, playerResearch, tileImprovements } = this._game, tile = unit.tile();
        return (unit instanceof Types_1.Land &&
            cities.getByTile(tile) === null &&
            (0, outOfDate_1.default)(unit, { playerResearch }) &&
            !tileImprovements
                .getByTile(tile)
                .some((improvement) => improvement instanceof Colony_1.default || improvement instanceof Structure_1.default));
    }
}
exports.Stranded = Stranded;
exports.default = Stranded;
//# sourceMappingURL=Stranded.js.map