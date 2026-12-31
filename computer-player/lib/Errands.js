"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Errands = exports.keptFor = exports.CITIES_PER_WORKER = exports.TRIED_AT_ONCE = exports.LOOKED_FOR_EVERY = exports.GIVEN_UP_FOR = exports.TRIED_FOR = void 0;
const StrategyNote_1 = require("@civ-clone/core-strategy/StrategyNote");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const Units_1 = require("../../unit/Units");
const isHuman_1 = require("../../difficulty/isHuman");
const isUnitAction_1 = require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction");
/** How long one is tried for, how long until one given up is tried again, and how often anything to go for is looked for. */
exports.TRIED_FOR = 80;
exports.GIVEN_UP_FOR = 40;
exports.LOOKED_FOR_EVERY = 5;
/** How many are tried, best first, for one that can be reached: a way that isn't there takes longest to look for. */
exports.TRIED_AT_ONCE = 3;
/** How many cities each of the workers a player keeps has to see to, at the most, while others are away. */
exports.CITIES_PER_WORKER = 4;
const keptFor = (player, { cities }) => Math.ceil(cities.getByPlayer(player).length / exports.CITIES_PER_WORKER);
exports.keptFor = keptFor;
const KEYS = 'civ3-computer-player:errand';
const kinds = ['barricade', 'colony', 'radar-tower'];
const keyOf = (kind, player) => (0, StrategyNote_1.generateKey)(`${KEYS}/${kind}`, player);
/** Which of `player`'s workers are away on an errand. */
const awayOf = (player, { strategyNotes }) => kinds
    .map((kind) => strategyNotes.getByKey(keyOf(kind, player)))
    .flatMap((note) => (note ? [note.value().workers] : []));
/**
 * What a computer player sends one of its workers away to do, one at a time of each kind, and which may use them up: so it
 *  never sends those it can't spare, nor any that are away already.
 */
class Errands extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        this._givenUp = new WeakMap();
        // Where nobody could get to when it was last looked for, so that the next look tries what comes after.
        this._unreached = new WeakMap();
        this._looked = new WeakMap();
        this._game = game;
    }
    handles(action) {
        return ((0, isUnitAction_1.default)(action) &&
            action.value() instanceof Units_1.Workers &&
            !(0, isHuman_1.default)(action.player(), this._game.clients));
    }
    attempt(action) {
        const workers = action.value(), errand = this.errandOf(workers.player());
        if (errand === null) {
            return this.setOut(workers);
        }
        if (errand.workers !== workers) {
            return false;
        }
        if (this.follow(errand)) {
            return true;
        }
        this.giveUp(workers.player(), errand.site);
        return false;
    }
    isGivenUp(player, site) {
        var _a, _b;
        return (this._game.turn.value() -
            ((_b = (_a = this._givenUp.get(player)) === null || _a === void 0 ? void 0 : _a.get(site)) !== null && _b !== void 0 ? _b : -Infinity) <=
            exports.GIVEN_UP_FOR);
    }
    /** The one `player`'s workers are on already, if it can still be done. */
    errandOf(player) {
        var _a, _b;
        const errand = (_b = (_a = this._game.strategyNotes
            .getByKey(keyOf(this.kind(), player))) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : null;
        if (errand === null) {
            return null;
        }
        // It is done, or something became of them.
        if (errand.workers.destroyed() || errand.workers.player() !== player) {
            this.forget(player);
            return null;
        }
        if (!this.isWorthwhile(player, errand.site) ||
            this._game.turn.value() - errand.since > exports.TRIED_FOR) {
            this.giveUp(player, errand.site);
            // Or they'd go on with what they were told to do.
            errand.workers.activate();
            return null;
        }
        return errand;
    }
    forget(player) {
        const note = this._game.strategyNotes.getByKey(keyOf(this.kind(), player));
        if (note) {
            this._game.strategyNotes.unregister(note);
        }
    }
    giveUp(player, site) {
        var _a;
        const given = (_a = this._givenUp.get(player)) !== null && _a !== void 0 ? _a : new Map();
        this.forget(player);
        this._givenUp.set(player, given.set(site, this._game.turn.value()));
    }
    /** Finds somewhere for `workers` to go, where there's anywhere, and has them start. */
    setOut(workers) {
        var _a, _b;
        const game = this._game, player = workers.player(), since = game.turn.value(), land = game.landMasses.getByTile(workers.tile()), looked = (_a = this._looked.get(player)) !== null && _a !== void 0 ? _a : new Map();
        if (land === null ||
            since - ((_b = looked.get(land)) !== null && _b !== void 0 ? _b : -Infinity) < exports.LOOKED_FOR_EVERY) {
            return false;
        }
        const away = awayOf(player, game);
        if (away.includes(workers) ||
            game.units
                .getByPlayer(player)
                .filter((unit) => unit instanceof Units_1.Workers && !away.includes(unit))
                .length <= this.kept(player)) {
            return false;
        }
        this._looked.set(player, looked.set(land, since));
        return this.nextOf(player, this.sitesFor(workers, land)).some((site) => {
            const errand = { site, since, workers };
            if (!this.follow(errand)) {
                this._unreached.get(player).add(site);
                return false;
            }
            // Done already, by any who stood there.
            if (!workers.destroyed()) {
                game.strategyNotes.replace(new StrategyNote_1.default(keyOf(this.kind(), player), errand));
            }
            return true;
        });
    }
    /** The few of `sites` to try now: the best that nobody failed to get to at a look before, or of them all once they have. */
    nextOf(player, sites) {
        var _a;
        const unreached = (_a = this._unreached.get(player)) !== null && _a !== void 0 ? _a : new Set(), untried = sites.filter((site) => !unreached.has(site));
        this._unreached.set(player, unreached);
        if (untried.length === 0) {
            sites.forEach((site) => unreached.delete(site));
        }
        return (untried.length === 0 ? sites : untried).slice(0, exports.TRIED_AT_ONCE);
    }
}
exports.Errands = Errands;
exports.default = Errands;
//# sourceMappingURL=Errands.js.map