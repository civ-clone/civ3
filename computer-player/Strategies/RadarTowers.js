"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RadarTowers = exports.FRONT = void 0;
const StrategyNote_1 = require("@civ-clone/core-strategy/StrategyNote");
const orders_1 = require("../lib/orders");
const structures_1 = require("../../structures/lib/structures");
const Actions_1 = require("../../structures/Actions");
const Structures_1 = require("../../structures/Structures");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const Units_1 = require("../../unit/Units");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const danger_1 = require("../lib/danger");
const enemies_1 = require("../../bombard/lib/enemies");
const isHuman_1 = require("../../difficulty/isHuman");
const isUnitAction_1 = require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction");
/** A city this near one of an enemy's, in tiles, is at the front. */
exports.FRONT = 8;
const [entry] = structures_1.structureTable.filter(({ structure }) => structure === Structures_1.RadarTower);
/**
 * How a computer player at war puts up Radar Towers: beside its cities nearest the enemy, one at a time. Whoever builds
 *  one is used up, so it never sends the last of its workers.
 */
class RadarTowers extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        this._game = game;
    }
    handles(action) {
        return ((0, isUnitAction_1.default)(action) &&
            action.value() instanceof Units_1.Workers &&
            !(0, isHuman_1.default)(action.player(), this._game.clients) &&
            this._game.playerResearch
                .getByPlayer(action.player())
                .completed(entry.advance));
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
        this.forget(workers.player());
        return false;
    }
    noteKey(player) {
        return (0, StrategyNote_1.generateKey)('civ3-computer-player:radar-tower', player);
    }
    forget(player) {
        const note = this._game.strategyNotes.getByKey(this.noteKey(player));
        if (note) {
            this._game.strategyNotes.unregister(note);
        }
    }
    /** The one `player` is putting up already, if it can still be done. */
    errandOf(player) {
        var _a, _b;
        const errand = (_b = (_a = this._game.strategyNotes
            .getByKey(this.noteKey(player))) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : null;
        if (errand === null) {
            return null;
        }
        if (errand.workers.destroyed() ||
            errand.workers.player() !== player ||
            !this.isSite(player, errand.site)) {
            this.forget(player);
            return null;
        }
        return errand;
    }
    isSite(player, tile) {
        return ((0, structures_1.mayBuild)(entry, player, tile, this._game) &&
            !(0, danger_1.isDangerous)(player, tile, this._game));
    }
    /** The cities of `player`'s near an enemy's that no Radar Tower helps, the nearest first. */
    front(player) {
        const game = this._game, theirs = game.cities
            .filter((city) => !city.destroyed() &&
            !(0, isBarbarian_1.default)(city.player()) &&
            (0, enemies_1.default)(player, city.player(), game))
            .map((city) => city.tile());
        return theirs.length === 0
            ? []
            : game.cities
                .getByPlayer(player)
                .filter((city) => !city.destroyed() && !(0, structures_1.hasRadar)(player, city.tile(), game))
                .map((city) => [
                city,
                Math.min(...theirs.map((tile) => city.tile().distanceFrom(tile))),
            ])
                .filter(([, distance]) => distance <= exports.FRONT)
                .sort(([, a], [, b]) => a - b)
                .map(([city]) => city);
    }
    setOut(workers) {
        const game = this._game, player = workers.player(), here = workers.tile(), land = game.landMasses.getByTile(here);
        if (land === null ||
            game.units.getByPlayer(player).filter((unit) => unit instanceof Units_1.Workers)
                .length < 2) {
            return false;
        }
        return this.front(player).some((city) => city
            .tile()
            .getNeighbours()
            .filter((tile) => land.hasTile(tile) && this.isSite(player, tile))
            .sort((a, b) => a.distanceFrom(here) - b.distanceFrom(here))
            .slice(0, 1)
            .some((site) => {
            const errand = { site, workers };
            if (!this.follow(errand)) {
                return false;
            }
            if (!workers.destroyed()) {
                game.strategyNotes.replace(new StrategyNote_1.default(this.noteKey(player), errand));
            }
            return true;
        }));
    }
    follow({ site, workers }) {
        return workers.tile() === site
            ? (0, orders_1.order)(workers, site, Actions_1.BuildRadarTower)
            : (0, orders_1.goTo)(workers, site);
    }
}
exports.RadarTowers = RadarTowers;
exports.default = RadarTowers;
//# sourceMappingURL=RadarTowers.js.map