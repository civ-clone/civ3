"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ColonyGuards = exports.isGuard = exports.ON_THE_WAY_FOR = exports.FROM_WITHIN = exports.LEFT_IN_CITY = void 0;
const Types_1 = require("../../unit/Types");
const StrategyNote_1 = require("@civ-clone/core-strategy/StrategyNote");
const orders_1 = require("../lib/orders");
const Units_1 = require("../../unit/Units");
const Colony_1 = require("../../colonies/Colony");
const Actions_1 = require("../../unit/Actions");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const isHuman_1 = require("../../difficulty/isHuman");
const isUnitAction_1 = require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction");
const unitTable_1 = require("../../unit/unitTable");
/** How many other guards a city has before it can spare one. */
exports.LEFT_IN_CITY = 2;
/** How far from its colony a guard is found, in tiles, and how long it's given to get there. */
exports.FROM_WITHIN = 12;
exports.ON_THE_WAY_FOR = 30;
const keyOf = (player) => (0, StrategyNote_1.generateKey)('civ3-computer-player:colony-guard', player);
/** Whether `unit` is one to hold a tile with: on land, and no better at attacking than at that. */
const isGuard = (unit) => {
    const entry = (0, unitTable_1.unitEntry)(unit);
    return (unit instanceof Types_1.Land &&
        !(unit instanceof Units_1.ArmyUnit) &&
        entry !== null &&
        entry.defence > 0 &&
        entry.defence >= entry.attack);
};
exports.isGuard = isGuard;
/**
 * How a computer player keeps its colonies, which anybody at war with it who gets to one destroys: it sends each a guard from
 *  a city that can spare one, one at a time, and has them stay.
 */
class ColonyGuards extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        this._colonies = new WeakMap();
        // Where nobody could get to, and when that was.
        this._unreached = new WeakMap();
        this._game = game;
    }
    handles(action) {
        return ((0, isUnitAction_1.default)(action) &&
            (0, exports.isGuard)(action.value()) &&
            !(0, isHuman_1.default)(action.player(), this._game.clients) &&
            this.coloniesOf(action.player()).length > 0);
    }
    attempt(action) {
        const unit = action.value(), player = unit.player(), here = unit.tile(), posting = this.postingOf(player);
        if ((posting === null || posting === void 0 ? void 0 : posting.guard) === unit) {
            if (here !== posting.site && (0, orders_1.goTo)(unit, posting.site)) {
                return true;
            }
            this.forget(player);
            if (here !== posting.site) {
                this.giveUp(player, posting.site);
                return false;
            }
        }
        if (this.coloniesOf(player).includes(here)) {
            // Nobody else there keeps it better than this one would.
            return !this.isGuarded(here, unit) && (0, orders_1.order)(unit, here, Actions_1.Fortify);
        }
        if (posting !== null || !this.canBeSpared(unit)) {
            return false;
        }
        const land = this._game.landMasses.getByTile(here), [site] = this.coloniesOf(player)
            .filter((tile) => (land === null || land === void 0 ? void 0 : land.hasTile(tile)) &&
            tile.distanceFrom(here) <= exports.FROM_WITHIN &&
            !this.isGivenUp(player, tile) &&
            !this.isGuarded(tile))
            .sort((a, b) => a.distanceFrom(here) - b.distanceFrom(here));
        if (site === undefined) {
            return false;
        }
        if (!(0, orders_1.goTo)(unit, site)) {
            this.giveUp(player, site);
            return false;
        }
        this._game.strategyNotes.replace(new StrategyNote_1.default(keyOf(player), {
            guard: unit,
            since: this._game.turn.value(),
            site,
        }));
        return true;
    }
    /** Looked for once a turn, as there can be thousands of improvements to look through. */
    coloniesOf(player) {
        const { tileImprovements, turn } = this._game, known = this._colonies.get(player);
        if ((known === null || known === void 0 ? void 0 : known.turn) === turn.value()) {
            return known.tiles;
        }
        const tiles = tileImprovements
            .filter((improvement) => improvement instanceof Colony_1.default && improvement.player() === player)
            .map((colony) => colony.tile());
        this._colonies.set(player, { turn: turn.value(), tiles });
        return tiles;
    }
    isGuarded(tile, but = null) {
        return this._game.units
            .getByTile(tile)
            .some((unit) => unit !== but && !unit.destroyed() && (0, exports.isGuard)(unit));
    }
    canBeSpared(unit) {
        const { cities, units } = this._game, city = cities.getByTile(unit.tile());
        return (city !== null &&
            units
                .getByTile(unit.tile())
                .filter((other) => other !== unit && (0, exports.isGuard)(other)).length >=
                exports.LEFT_IN_CITY);
    }
    isGivenUp(player, site) {
        var _a, _b;
        return (this._game.turn.value() -
            ((_b = (_a = this._unreached.get(player)) === null || _a === void 0 ? void 0 : _a.get(site)) !== null && _b !== void 0 ? _b : -Infinity) <=
            exports.ON_THE_WAY_FOR);
    }
    giveUp(player, site) {
        var _a;
        this._unreached.set(player, ((_a = this._unreached.get(player)) !== null && _a !== void 0 ? _a : new Map()).set(site, this._game.turn.value()));
    }
    forget(player) {
        const note = this._game.strategyNotes.getByKey(keyOf(player));
        if (note) {
            this._game.strategyNotes.unregister(note);
        }
    }
    /** Whoever is on their way, while there's still a colony for them to go to. */
    postingOf(player) {
        var _a, _b;
        const posting = (_b = (_a = this._game.strategyNotes.getByKey(keyOf(player))) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : null;
        if (posting === null) {
            return null;
        }
        const { guard, since, site } = posting, late = this._game.turn.value() - since > exports.ON_THE_WAY_FOR;
        if (!late &&
            !guard.destroyed() &&
            guard.player() === player &&
            this.coloniesOf(player).includes(site) &&
            !this.isGuarded(site, guard)) {
            return posting;
        }
        this.forget(player);
        if (late) {
            this.giveUp(player, site);
        }
        if (!guard.destroyed() && guard.player() === player) {
            // Or it would go on with what it was told to do.
            guard.activate();
        }
        return null;
    }
}
exports.ColonyGuards = ColonyGuards;
exports.default = ColonyGuards;
//# sourceMappingURL=ColonyGuards.js.map