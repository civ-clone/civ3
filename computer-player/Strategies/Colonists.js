"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Colonists = exports.LOOKED_FOR_EVERY = exports.GIVEN_UP_FOR = exports.TRIED_FOR = exports.FARTHEST = exports.NEAREST = exports.CITIES_FOR_COLONIES = void 0;
const Actions_1 = require("../../unit/Actions");
const StrategyNote_1 = require("@civ-clone/core-strategy/StrategyNote");
const orders_1 = require("../lib/orders");
const colonies_1 = require("../../colonies/lib/colonies");
const Colony_1 = require("../../colonies/Colony");
const FoundColony_1 = require("../../colonies/FoundColony");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const Units_1 = require("../../unit/Units");
const enemies_1 = require("../../bombard/lib/enemies");
const isHuman_1 = require("../../difficulty/isHuman");
const isUnitAction_1 = require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction");
const network_1 = require("../../resources/lib/network");
const worth_1 = require("../../resources/lib/worth");
/** Nobody sends workers away for good with fewer cities than this. */
exports.CITIES_FOR_COLONIES = 3;
/** How far from a player's cities a colony may be: any nearer and their borders reach it in time, any farther is a long road. */
exports.NEAREST = 3;
exports.FARTHEST = 8;
/** How long one is tried for, how long until one given up is tried again, and how often anything to go for is looked for. */
exports.TRIED_FOR = 80;
exports.GIVEN_UP_FOR = 40;
exports.LOOKED_FOR_EVERY = 5;
/**
 * How a computer player gets what lies in nobody's land: one of its workers lays a road to a luxury or a strategic resource it
 *  hasn't got, and settles there once the road joins it to the capital.
 */
class Colonists extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        this._givenUp = new WeakMap();
        this._looked = new WeakMap();
        this._game = game;
    }
    handles(action) {
        return ((0, isUnitAction_1.default)(action) &&
            action.value() instanceof Units_1.Workers &&
            !(0, isHuman_1.default)(action.player(), this._game.clients));
    }
    attempt(action) {
        var _a;
        const workers = action.value(), errand = (_a = this.errandOf(workers.player())) !== null && _a !== void 0 ? _a : this.setOut(workers);
        if (errand === null || errand.workers !== workers) {
            return false;
        }
        if (this.follow(errand)) {
            return true;
        }
        this.giveUp(workers.player(), errand.site);
        return false;
    }
    noteKey(player) {
        return (0, StrategyNote_1.generateKey)('civ3-computer-player:colony', player);
    }
    /** What `player`'s workers are about already, if it can still be done. */
    errandOf(player) {
        var _a, _b;
        const errand = (_b = (_a = this._game.strategyNotes
            .getByKey(this.noteKey(player))) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : null;
        if (errand === null) {
            return null;
        }
        if (errand.workers.destroyed() ||
            errand.workers.player() !== player ||
            !(0, colonies_1.maySettle)(player, errand.site, this._game) ||
            this.isDangerous(player, errand.site) ||
            this._game.turn.value() - errand.since > exports.TRIED_FOR) {
            this.giveUp(player, errand.site);
            return null;
        }
        return errand;
    }
    giveUp(player, site) {
        var _a;
        const note = this._game.strategyNotes.getByKey(this.noteKey(player)), given = (_a = this._givenUp.get(player)) !== null && _a !== void 0 ? _a : new Map();
        if (note) {
            this._game.strategyNotes.unregister(note);
        }
        this._givenUp.set(player, given.set(site, this._game.turn.value()));
    }
    /** Finds something for `workers` to go and get, where there's anything. */
    setOut(workers) {
        const game = this._game, player = workers.player(), turn = game.turn.value(), looked = this._looked.get(player);
        if ((looked !== undefined && turn - looked < exports.LOOKED_FOR_EVERY) ||
            game.cities.getByPlayer(player).length < exports.CITIES_FOR_COLONIES ||
            // The last of them has the land to work.
            game.units.getByPlayer(player).filter((unit) => unit instanceof Units_1.Workers)
                .length < 2) {
            return null;
        }
        this._looked.set(player, turn);
        const site = this.bestSite(workers);
        if (site === null) {
            return null;
        }
        const errand = { site, since: turn, workers };
        game.strategyNotes.replace(new StrategyNote_1.default(this.noteKey(player), errand));
        return errand;
    }
    /** The best of what `workers`' player knows of and lacks: what it would be worth to them, for how far it is. */
    bestSite(workers) {
        const game = this._game, player = workers.player(), cities = game.cities.getByPlayer(player).map((city) => city.tile()), world = game.playerWorlds.getByPlayer(player), given = this._givenUp.get(player), worth = new Map(), worthFor = (resource) => {
            if (!worth.has(resource)) {
                worth.set(resource, 
                // One already on its way, or cut off for now.
                this.hasColonyOn(player, resource)
                    ? 0
                    : (0, worth_1.default)(game, player, resource));
            }
            return worth.get(resource);
        };
        return [
            ...new Set(cities.flatMap((city) => city.getSurroundingArea(exports.FARTHEST).entries())),
        ]
            .filter((tile) => {
            var _a;
            return game.turn.value() - ((_a = given === null || given === void 0 ? void 0 : given.get(tile)) !== null && _a !== void 0 ? _a : -Infinity) > exports.GIVEN_UP_FOR &&
                (0, colonies_1.maySettle)(player, tile, game) &&
                world.includes(tile) &&
                !this.isDangerous(player, tile);
        })
            .map((tile) => {
            const distance = Math.min(...cities.map((city) => city.distanceFrom(tile)));
            return [
                tile,
                distance < exports.NEAREST
                    ? 0
                    : Math.max(...(0, colonies_1.knownResources)(player, tile, game).map(({ resource }) => worthFor(resource))) / distance,
            ];
        })
            .filter(([, score]) => score > 0)
            .reduce((best, site) => (site[1] > best[1] ? site : best), [null, 0])[0];
    }
    hasColonyOn(player, resource) {
        const game = this._game;
        return game.tileImprovements
            .entries()
            .some((improvement) => improvement instanceof Colony_1.default &&
            improvement.player() === player &&
            game.terrainFeatures
                .getByTerrain(improvement.tile().terrain())
                .some((feature) => feature instanceof resource));
    }
    /** Whether an enemy, or the barbarians, are on `tile` or next to it. */
    isDangerous(player, tile) {
        return [tile, ...tile.getNeighbours()].some((near) => this._game.units
            .getByTile(near)
            .some((unit) => (0, enemies_1.default)(player, unit.player(), this._game)));
    }
    /** Does the next thing towards a colony, and says whether there was one to do. */
    follow({ site, workers }) {
        const player = workers.player(), network = (0, network_1.default)(this._game), here = workers.tile(), capital = network.capitalOf(player);
        if (network.reaches(player, site)) {
            return here === site
                ? (0, orders_1.order)(workers, site, FoundColony_1.default)
                : (0, orders_1.goTo)(workers, site);
        }
        if (capital === null) {
            return false;
        }
        // Its road is known to join the capital from the next turn on.
        if (here === site) {
            return ((0, orders_1.order)(workers, here, Actions_1.BuildRoad) ||
                this.layTo(workers, capital.tile()) ||
                (0, orders_1.order)(workers, here, Actions_1.NoOrders));
        }
        return this.layTo(workers, site);
    }
    /** Has `workers` go to `to`, and lay a road on every tile of the way that has none. */
    layTo(workers, to) {
        return workers.tile().isNeighbourOf(to)
            ? (0, orders_1.order)(workers, workers.tile(), Actions_1.BuildRoad) || (0, orders_1.goTo)(workers, to)
            : (0, orders_1.order)(workers, to, Actions_1.RoadTo);
    }
}
exports.Colonists = Colonists;
exports.default = Colonists;
//# sourceMappingURL=Colonists.js.map