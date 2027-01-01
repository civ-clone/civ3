"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Guns = exports.GUNS_A_CITY = exports.NEAR_THE_FRONT = void 0;
const front_1 = require("../lib/front");
const orders_1 = require("../lib/orders");
const Actions_1 = require("../../unit/Actions");
const Types_1 = require("../../unit/Types");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const garrison_1 = require("../lib/garrison");
const guns_1 = require("../lib/guns");
const enemies_1 = require("../../bombard/lib/enemies");
const isHuman_1 = require("../../difficulty/isHuman");
const isUnitAction_1 = require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction");
/** How near an enemy's city one of ours is, in tiles, to keep guns in, and how many. */
exports.NEAR_THE_FRONT = 10;
exports.GUNS_A_CITY = 2;
/** The furthest, in tiles, a gun goes by itself, and how far out of its way an enemy is that could still take it. */
const FURTHEST = 20;
const OUT_OF_THE_WAY = 4;
/** How many cities a gun tries to get to before it stays where it is: looking for a way is slow. */
const TRIES = 3;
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
            (0, guns_1.isGun)(action.value()) &&
            !(0, isHuman_1.default)(action.value().player(), this._game.clients));
    }
    attempt(action) {
        const gun = action.value(), here = gun.tile();
        return (this.postsFor(gun).some((tile) => (0, orders_1.goTo)(gun, tile)) ||
            // Never dug in, which is for good: it's asked again next turn, and digging in adds nothing to a defence of none.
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
                (0, guns_1.isGun)(other)).length < exports.GUNS_A_CITY, atHome = ((_a = game.cities.getByTile(here)) === null || _a === void 0 ? void 0 : _a.player()) === player;
        if (atHome && (theirs.length === 0 || (needs(here) && isPost(here)))) {
            return [];
        }
        const posts = (0, front_1.citiesByLand)(player, here, game)
            .map((city) => city.tile())
            .filter((tile) => tile !== here &&
            (needs(tile) || !atHome) &&
            tile.distanceFrom(here) <= FURTHEST &&
            isPost(tile));
        if (posts.length === 0) {
            return [];
        }
        // It goes by itself, and whoever meets it on the way has it.
        const raiders = game.units
            .filter((other) => other instanceof Types_1.Land &&
            !other.destroyed() &&
            other.attack().value() > 0 &&
            (0, enemies_1.default)(player, other.player(), game))
            .map((other) => other.tile()), isSafe = (tile) => !raiders.some((raider) => raider.distanceFrom(here) + raider.distanceFrom(tile) <=
            here.distanceFrom(tile) + OUT_OF_THE_WAY);
        return posts
            .filter((tile) => !atHome || isSafe(tile))
            .sort((a, b) => Number(needs(b)) - Number(needs(a)) ||
            a.distanceFrom(here) - b.distanceFrom(here))
            .slice(0, TRIES);
    }
}
exports.Guns = Guns;
exports.default = Guns;
//# sourceMappingURL=Guns.js.map