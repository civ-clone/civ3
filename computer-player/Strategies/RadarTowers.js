"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RadarTowers = exports.CITIES_PER_WORKER = exports.FRONT = void 0;
const Errands_1 = require("../lib/Errands");
const orders_1 = require("../lib/orders");
const structures_1 = require("../../structures/lib/structures");
const Actions_1 = require("../../structures/Actions");
const Structures_1 = require("../../structures/Structures");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const danger_1 = require("../lib/danger");
const enemies_1 = require("../../bombard/lib/enemies");
/** A city this near one of an enemy's, in tiles, is at the front. */
exports.FRONT = 8;
/** How many cities each of the workers a player keeps has to see to, at the most. */
exports.CITIES_PER_WORKER = 4;
const [entry] = structures_1.structureTable.filter(({ structure }) => structure === Structures_1.RadarTower);
/** How a computer player at war puts up Radar Towers: beside its cities nearest the enemy, one at a time. */
class RadarTowers extends Errands_1.default {
    kind() {
        return 'radar-tower';
    }
    kept(player) {
        return Math.ceil(this._game.cities.getByPlayer(player).length / exports.CITIES_PER_WORKER);
    }
    handles(action) {
        return (super.handles(action) &&
            this._game.playerResearch
                .getByPlayer(action.player())
                .completed(entry.advance));
    }
    isWorthwhile(player, site) {
        return (this.isSite(player, site) &&
            this.front(player).some((city) => city.tile().isNeighbourOf(site)));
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
    /** The nearest place to `workers` beside each city at the front. */
    sitesFor(workers, land) {
        const player = workers.player(), here = workers.tile();
        return this.front(player).flatMap((city) => city
            .tile()
            .getNeighbours()
            .filter((tile) => land.hasTile(tile) &&
            !this.isGivenUp(player, tile) &&
            this.isSite(player, tile))
            .sort((a, b) => a.distanceFrom(here) - b.distanceFrom(here))
            .slice(0, 1));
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