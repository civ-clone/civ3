"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.askToRaze = exports.wouldRaze = exports.abandon = exports.raze = exports.canAbandon = exports.takenFrom = exports.canRaze = exports.PEOPLE_A_WORKER = void 0;
const nationOf_1 = require("../../unit/lib/nationOf");
const ChoiceMeta_1 = require("@civ-clone/core-client/ChoiceMeta");
const Razed_1 = require("../Razed");
const Wonder_1 = require("@civ-clone/core-wonder/Wonder");
const Units_1 = require("../../unit/Units");
const CityHeritage_1 = require("../../culture/CityHeritage");
const civ1Distance_1 = require("../../world/lib/civ1Distance");
const standing_1 = require("../../culture/lib/standing");
const Foreigners_1 = require("../../culture/Foreigners");
const isHuman_1 = require("../../difficulty/isHuman");
/** How many of a razed city's people make one lot of Workers. */
exports.PEOPLE_A_WORKER = 2;
/** Whether `city` can be razed now: only on the turn it was taken. */
const canRaze = (city, game) => {
    var _a;
    return !city.destroyed() &&
        ((_a = game.extension(CityHeritage_1.cityHeritages).getByCity(city)) === null || _a === void 0 ? void 0 : _a.takenOn()) ===
            game.turn.value();
};
exports.canRaze = canRaze;
/** Who `city` was taken from this turn, or `null`. */
const takenFrom = (city, game) => {
    var _a, _b;
    return (0, exports.canRaze)(city, game)
        ? (_b = (_a = game
            .extension(Foreigners_1.foreigners)
            .getByCity(city)
            .find((entry) => entry.lostOn() === game.turn.value() &&
            entry.player() !== city.player())) === null || _a === void 0 ? void 0 : _a.player()) !== null && _b !== void 0 ? _b : null
        : null;
};
exports.takenFrom = takenFrom;
/** Whether its owner can abandon `city`: any but their last. */
const canAbandon = (city, game) => !city.destroyed() &&
    game.cities
        .getByPlayer(city.player())
        .some((other) => other !== city && !other.destroyed());
exports.canAbandon = canAbandon;
/** Destroys a city just taken from `loser`, and puts half those left in it to work. */
const raze = (city, loser, game) => {
    var _a;
    const player = city.player(), tile = city.tile(), workers = Math.floor(game.cityGrowth.getByCity(city).size() / exports.PEOPLE_A_WORKER), [most] = game
        .extension(Foreigners_1.foreigners)
        .getByCity(city)
        .filter((entry) => entry.citizens() > 0)
        .sort((a, b) => b.citizens() - a.citizens()), nation = (_a = most === null || most === void 0 ? void 0 : most.player()) !== null && _a !== void 0 ? _a : player;
    city.destroy(null, new Razed_1.default(player, loser));
    for (let made = 0; made < workers; made++) {
        const unit = new Units_1.Workers(null, player, tile, game.rules);
        unit.moves().set(0);
        (0, nationOf_1.setNation)(unit, nation, game);
    }
    game.engine.emit('city:razed', city, player, loser, workers);
};
exports.raze = raze;
/** Has everybody leave `city`, which is gone with them. */
const abandon = (city, game) => {
    if (!(0, exports.canAbandon)(city, game)) {
        return false;
    }
    city.destroy();
    game.engine.emit('city:abandoned', city, city.player());
    return true;
};
exports.abandon = abandon;
const nearest = (city, player, game) => Math.min(...game.cities
    .getByPlayer(player)
    .filter((other) => other !== city && !other.destroyed())
    .map((other) => (0, civ1Distance_1.civ1Distance)(other.tile(), city.tile())));
/** How many times their culture has to be ours for a computer player to expect the city back with them. */
const FAR_AHEAD = 3;
/**
 * Whether a computer player would sooner have the city gone. Nobody has found how the original's decide: here, it is
 *  one with no Wonder, nearer a city of its old owner's than any of its captor's, when their culture is so far ahead
 *  that it would only go back to them.
 */
const wouldRaze = (city, player, loser, game) => (0, exports.canAbandon)(city, game) &&
    !game.cityImprovements
        .getByCity(city)
        .some((building) => building instanceof Wonder_1.default) &&
    (0, standing_1.empireCulture)(loser, game) >
        FAR_AHEAD * Math.max(1, (0, standing_1.empireCulture)(player, game)) &&
    nearest(city, loser, game) < nearest(city, player, game);
exports.wouldRaze = wouldRaze;
/** Asks a person whether to keep a city they have just taken. They can still raze it later that turn. */
const askToRaze = async (city, player, loser, game) => {
    const [client] = game.clients.getBy('player', player);
    if (client === undefined || !(0, isHuman_1.default)(player, game.clients)) {
        return;
    }
    const answer = await client.chooseFromList(new ChoiceMeta_1.default([false, true], 'city.raze', city));
    if (answer === true && city.player() === player && (0, exports.canRaze)(city, game)) {
        (0, exports.raze)(city, loser, game);
    }
};
exports.askToRaze = askToRaze;
//# sourceMappingURL=raze.js.map