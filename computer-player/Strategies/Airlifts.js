"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Airlifts = exports.WORTH_FLYING = void 0;
const ColonyGuards_1 = require("./ColonyGuards");
const front_1 = require("../lib/front");
const Airlift_1 = require("@civ-clone/base-unit-action-airlift/Airlift");
const Types_1 = require("../../unit/Types");
const Strategy_1 = require("@civ-clone/core-strategy/Strategy");
const drops_1 = require("../../airborne/lib/drops");
const isHuman_1 = require("../../difficulty/isHuman");
const isUnitAction_1 = require("@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction");
const orders_1 = require("../lib/orders");
const unitTable_1 = require("../../unit/unitTable");
/** How much nearer the enemy, in tiles, somewhere has to be to be worth flying to. */
exports.WORTH_FLYING = 10;
/** How a computer player at war gets its troops to it: by air, from an Airport far from the enemy's cities to one nearer. */
class Airlifts extends Strategy_1.default {
    constructor(game) {
        super(game.rules);
        this._game = game;
    }
    handles(action) {
        if (!(0, isUnitAction_1.default)(action)) {
            return false;
        }
        const unit = action.value(), entry = (0, unitTable_1.unitEntry)(unit), city = this._game.cities.getByTile(unit.tile());
        return (unit instanceof Types_1.Land &&
            entry !== null &&
            entry.attack + entry.defence > 0 &&
            city !== null &&
            city.player() === unit.player() &&
            !(0, isHuman_1.default)(unit.player(), this._game.clients) &&
            (0, drops_1.hasAirport)(city, this._game));
    }
    attempt(action) {
        const game = this._game, unit = action.value(), here = unit.tile(), theirs = (0, front_1.enemyCities)(unit.player(), game), now = (0, front_1.nearest)(here, theirs);
        if (theirs.length === 0 ||
            game.units
                .getByTile(here)
                .filter((other) => other !== unit && (0, ColonyGuards_1.isGuard)(other)).length <
                ColonyGuards_1.LEFT_IN_CITY) {
            return false;
        }
        // One of them may have flown somebody already this turn.
        return game.cities
            .getByPlayer(unit.player())
            .filter((city) => !city.destroyed() && (0, drops_1.hasAirport)(city, game))
            .map((city) => city.tile())
            .filter((tile) => (0, front_1.nearest)(tile, theirs) + exports.WORTH_FLYING <= now)
            .sort((a, b) => (0, front_1.nearest)(a, theirs) - (0, front_1.nearest)(b, theirs))
            .some((tile) => (0, orders_1.order)(unit, tile, Airlift_1.Airlift));
    }
}
exports.Airlifts = Airlifts;
exports.default = Airlifts;
//# sourceMappingURL=Airlifts.js.map