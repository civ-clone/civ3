"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Guns = exports.isGun = exports.GUNS_A_CITY = exports.NEAR_THE_FRONT = void 0;
const front_1 = require("../lib/front");
const orders_1 = require("../lib/orders");
const Actions_1 = require("../../unit/Actions");
const Types_1 = require("../../unit/Types");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const garrison_1 = require("../lib/garrison");
const isHuman_1 = require("../../difficulty/isHuman");
const isUnitAction_1 = require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction");
const unitTable_1 = require("../../unit/unitTable");
/** How near an enemy's city one of ours is, in tiles, to keep guns in, and how many. */
exports.NEAR_THE_FRONT = 10;
exports.GUNS_A_CITY = 2;
/** How many cities a gun tries to get to before it stays where it is: looking for a way is slow. */
const TRIES = 3;
/** Whether `unit` is a gun, which can't fight for itself. */
const isGun = (unit) => {
    var _a, _b, _c;
    return unit instanceof Types_1.Land &&
        ((_c = (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.jobs) === null || _b === void 0 ? void 0 : _b.includes('artillery')) !== null && _c !== void 0 ? _c : false);
};
exports.isGun = isGun;
/**
 * Where a computer player keeps its guns: with somebody to guard them, in the cities nearest the enemy's, from where they fire
 *  on whoever comes near (`Bombardment`, asked first) and on whoever attacks. The original's mostly do too, and don't bring
 *  them along to take a city.
 */
class Guns extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        this._game = game;
    }
    handles(action) {
        return ((0, isUnitAction_1.default)(action) &&
            (0, exports.isGun)(action.value()) &&
            !(0, isHuman_1.default)(action.value().player(), this._game.clients));
    }
    attempt(action) {
        const gun = action.value(), here = gun.tile();
        return (this.postsFor(gun).some((tile) => (0, orders_1.goTo)(gun, tile)) ||
            (0, orders_1.order)(gun, here, Actions_1.Fortify) ||
            (0, orders_1.order)(gun, here, Actions_1.NoOrders));
    }
    /** The cities `gun` would be of more use in than where it is, the best first. */
    postsFor(gun) {
        var _a;
        const game = this._game, player = gun.player(), here = gun.tile(), theirs = (0, front_1.enemyCities)(player, game), isPost = (tile) => (0, garrison_1.isGuarded)(tile, player, game), needs = (tile) => (0, front_1.nearest)(tile, theirs) <= exports.NEAR_THE_FRONT &&
            game.units
                .getByTile(tile)
                .filter((other) => other !== gun &&
                !other.destroyed() &&
                other.player() === player &&
                (0, exports.isGun)(other)).length < exports.GUNS_A_CITY, atHome = ((_a = game.cities.getByTile(here)) === null || _a === void 0 ? void 0 : _a.player()) === player;
        if (atHome && (theirs.length === 0 || needs(here))) {
            return [];
        }
        return game.cities
            .getByPlayer(player)
            .filter((city) => !city.destroyed())
            .map((city) => city.tile())
            .filter((tile) => tile !== here && isPost(tile) && (needs(tile) || !atHome))
            .sort((a, b) => Number(needs(b)) - Number(needs(a)) ||
            a.distanceFrom(here) - b.distanceFrom(here))
            .slice(0, TRIES);
    }
}
exports.Guns = Guns;
exports.default = Guns;
//# sourceMappingURL=Guns.js.map