"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.askToRaze = exports.wouldRaze = exports.abandon = exports.raze = exports.canAbandon = exports.canRaze = exports.takenFrom = exports.PEOPLE_A_WORKER = void 0;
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
const hasAnother = (city, { cities }) => cities
    .getByPlayer(city.player())
    .some((other) => other !== city && !other.destroyed());
/** Who `city` was taken from this turn, or `null`. */
const takenFrom = (city, game) => {
    const heritage = game.extension(CityHeritage_1.cityHeritages).getByCity(city);
    return !city.destroyed() && (heritage === null || heritage === void 0 ? void 0 : heritage.takenOn()) === game.turn.value()
        ? heritage.takenFrom()
        : null;
};
exports.takenFrom = takenFrom;
/** Whether its owner can raze `city`: only on the turn they took it, and not when it is all they have. */
const canRaze = (city, game) => (0, exports.takenFrom)(city, game) !== null && hasAnother(city, game);
exports.canRaze = canRaze;
/** Whether its owner can abandon `city`: any but their last, and one just taken is razed instead. */
const canAbandon = (city, game) => !city.destroyed() && (0, exports.takenFrom)(city, game) === null && hasAnother(city, game);
exports.canAbandon = canAbandon;
/** Whose people most of those in `city` are: its owner's, unless there are more of another's. */
const nationOfMost = (city, game) => {
    const others = game.extension(Foreigners_1.foreigners).getByCity(city), own = others.reduce((left, entry) => left - entry.citizens(), game.cityGrowth.getByCity(city).size()), [most] = [...others].sort((a, b) => b.citizens() - a.citizens());
    return most !== undefined && most.citizens() > own
        ? most.player()
        : city.player();
};
/** Destroys a city just taken, and puts half those left in it to work. */
const raze = (city, game) => {
    const loser = (0, exports.takenFrom)(city, game);
    if (loser === null || !(0, exports.canRaze)(city, game)) {
        return false;
    }
    const player = city.player(), tile = city.tile(), workers = Math.floor(game.cityGrowth.getByCity(city).size() / exports.PEOPLE_A_WORKER), nation = nationOfMost(city, game);
    city.destroy(null, new Razed_1.default(player, loser));
    for (let made = 0; made < workers; made++) {
        const unit = new Units_1.Workers(null, player, tile, game.rules);
        unit.moves().set(0);
        (0, nationOf_1.setNation)(unit, nation, game);
    }
    game.engine.emit('city:razed', city, player, loser, workers);
    return true;
};
exports.raze = raze;
/** Has everybody leave `city`, which is gone with them. */
const abandon = (city, game) => {
    if (!(0, exports.canAbandon)(city, game)) {
        return false;
    }
    city.destroy();
    game.engine.emit('city:deserted', city, city.player());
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
const wouldRaze = (city, player, loser, game) => hasAnother(city, game) &&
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
    if (!(0, exports.canRaze)(city, game) ||
        client === undefined ||
        !(0, isHuman_1.default)(player, game.clients)) {
        return;
    }
    const answer = await client.chooseFromList(new ChoiceMeta_1.default([false, true], 'city.raze', { city }));
    // It may have changed hands again before they answered.
    if (answer === true &&
        city.player() === player &&
        (0, exports.takenFrom)(city, game) === loser) {
        (0, exports.raze)(city, game);
    }
};
exports.askToRaze = askToRaze;
//# sourceMappingURL=raze.js.map