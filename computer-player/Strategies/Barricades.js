"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Barricades = void 0;
const Actions_1 = require("../../unit/Actions");
const Errands_1 = require("../lib/Errands");
const orders_1 = require("../lib/orders");
const TileImprovements_1 = require("../../world/TileImprovements");
const Colony_1 = require("../../colonies/Colony");
const Advances_1 = require("../../science/Advances");
const danger_1 = require("../lib/danger");
const garrison_1 = require("../lib/garrison");
/** How a computer player makes its colonies easier to hold: a Fortress where one is guarded, and then a Barricade of it. */
class Barricades extends Errands_1.default {
    kind() {
        return 'barricade';
    }
    kept(player) {
        return (0, Errands_1.keptFor)(player, this._game);
    }
    handles(action) {
        return (super.handles(action) &&
            this._game.playerResearch
                .getByPlayer(action.player())
                .completed(Advances_1.Construction));
    }
    isWorthwhile(player, site) {
        const works = this._game.tileImprovements.getByTile(site);
        return (works.some((work) => work instanceof Colony_1.default && work.player() === player) &&
            !works.some((work) => work instanceof TileImprovements_1.Barricade) &&
            (0, garrison_1.isGuarded)(site, player, this._game) &&
            !(0, danger_1.isDangerous)(player, site, this._game));
    }
    sitesFor(workers, land) {
        const player = workers.player(), here = workers.tile();
        return this._game.tileImprovements
            .filter((work) => work instanceof Colony_1.default && work.player() === player)
            .map((colony) => colony.tile())
            .filter((tile) => land.hasTile(tile) &&
            !this.isGivenUp(player, tile) &&
            this.isWorthwhile(player, tile))
            .sort((a, b) => a.distanceFrom(here) - b.distanceFrom(here));
    }
    follow({ site, workers }) {
        return workers.tile() === site
            ? (0, orders_1.order)(workers, site, Actions_1.BuildFortress) ||
                (0, orders_1.order)(workers, site, Actions_1.BuildBarricade)
            : (0, orders_1.goTo)(workers, site);
    }
}
exports.Barricades = Barricades;
exports.default = Barricades;
//# sourceMappingURL=Barricades.js.map