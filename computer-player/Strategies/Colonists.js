"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Colonists = exports.FARTHEST = exports.NEAREST = exports.CITIES_FOR_COLONIES = void 0;
const Actions_1 = require("../../unit/Actions");
const Errands_1 = require("../lib/Errands");
const orders_1 = require("../lib/orders");
const colonies_1 = require("../../colonies/lib/colonies");
const Colony_1 = require("../../colonies/Colony");
const FoundColony_1 = require("../../colonies/FoundColony");
const danger_1 = require("../lib/danger");
const network_1 = require("../../resources/lib/network");
const worth_1 = require("../../resources/lib/worth");
/** Nobody sends workers away for good with fewer cities than this. */
exports.CITIES_FOR_COLONIES = 3;
/** How far from a player's cities a colony may be: any nearer and their borders reach it in time, any farther is a long road. */
exports.NEAREST = 3;
exports.FARTHEST = 8;
/**
 * How a computer player gets what lies in nobody's land: one of its workers lays a road to a luxury or a strategic resource it
 *  hasn't got, and settles there once the road joins it to the capital.
 */
class Colonists extends Errands_1.default {
    kind() {
        return 'colony';
    }
    /** The last of them has the land to work. */
    kept() {
        return 1;
    }
    isWorthwhile(player, site) {
        return ((0, colonies_1.maySettle)(player, site, this._game) &&
            !(0, danger_1.isDangerous)(player, site, this._game));
    }
    /** The best of what `workers`' player knows of and lacks on `land`: what it would be worth to them, for how far it is. */
    sitesFor(workers, land) {
        const game = this._game, player = workers.player();
        if (game.cities.getByPlayer(player).length < exports.CITIES_FOR_COLONIES ||
            this.homesOf(player, land).length === 0) {
            return [];
        }
        const cities = game.cities.getByPlayer(player).map((city) => city.tile()), world = game.playerWorlds.getByPlayer(player), worth = new Map(), worthFor = (resource) => {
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
            .filter((tile) => !this.isGivenUp(player, tile) &&
            (0, colonies_1.maySettle)(player, tile, game) &&
            world.includes(tile) &&
            land.hasTile(tile) &&
            !(0, danger_1.isDangerous)(player, tile, game))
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
            .sort(([, a], [, b]) => b - a)
            .map(([tile]) => tile);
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
    /** The cities on `land` that a road would join a colony of `player`'s to: those joined to the capital, by whatever way. */
    homesOf(player, land) {
        const network = (0, network_1.default)(this._game), capital = network.capitalOf(player);
        return capital === null
            ? []
            : [...network.groupOf(capital).cities].filter((city) => land.hasTile(city.tile()));
    }
    /** Does the next thing towards a colony, and says whether there was one to do. */
    follow(errand) {
        const { site, workers } = errand, player = workers.player(), here = workers.tile(), land = this._game.landMasses.getByTile(here);
        if ((0, network_1.default)(this._game).reaches(player, site)) {
            return here === site
                ? (0, orders_1.order)(workers, site, FoundColony_1.default)
                : (0, orders_1.goTo)(workers, site);
        }
        if (here === site && (0, orders_1.order)(workers, here, Actions_1.BuildRoad)) {
            return true;
        }
        if (here !== site && !errand.back) {
            return this.layTo(workers, site);
        }
        const homes = land === null ? [] : this.homesOf(player, land);
        // The road is laid all the way, and nothing can go along it: it's through the land of an enemy.
        if (homes.some((city) => city.tile() === here)) {
            return false;
        }
        errand.back = true;
        return homes
            .map((city) => [
            city.tile(),
            city.tile().distanceFrom(here),
        ])
            .sort(([, a], [, b]) => a - b)
            .slice(0, Errands_1.TRIED_AT_ONCE)
            .some(([tile]) => this.layTo(workers, tile));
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