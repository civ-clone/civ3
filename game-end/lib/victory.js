"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.elected = exports.votesOn = exports.standingOn = exports.unitedNationsIn = exports.electedBy = exports.voteOf = exports.candidates = exports.winsByCulture = exports.dominates = exports.sharesOf = exports.contenders = exports.TURNS_AFTER_DECLINING = exports.TURNS_BETWEEN_ELECTIONS = exports.STANDS_WITH = exports.CITY_CULTURE = exports.DOMINATION = void 0;
const standing_1 = require("../../diplomacy/lib/standing");
const isHuman_1 = require("../../difficulty/isHuman");
const attitude_1 = require("../../diplomacy/lib/attitude");
const Wonders_1 = require("../../wonder/Wonders");
const borders_1 = require("../../culture/lib/borders");
const currentWorld_1 = require("../../world/lib/currentWorld");
const Elections_1 = require("../Elections");
const standing_2 = require("../../culture/lib/standing");
const civilizations_1 = require("@civ-clone/base-game-end/lib/civilizations");
const score_1 = require("../../score/Rules/Player/score");
const Vote_1 = require("../Vote");
const worldSize_1 = require("../../world/lib/worldSize");
/** How much of the world's land, and of its people, a civilization needs to dominate it. */
exports.DOMINATION = 0.66;
/** The culture with which a single city wins. */
exports.CITY_CULTURE = 20000;
/** How much of the land, or of the people, has a civilization stand for election. */
exports.STANDS_WITH = 0.25;
/** The turns from when one election is called to when another may be, and from when their founder would rather not. */
exports.TURNS_BETWEEN_ELECTIONS = 11;
exports.TURNS_AFTER_DECLINING = 20;
/**
 * The civilizations still in the game that could win it, and vote. One an add-on keeps out of it (`CountsForConquest`), as
 *  a city state, does neither.
 */
const contenders = (game) => (0, civilizations_1.default)(game.players.entries(), game.rules).filter((player) => game.playerWorlds.some((world) => world.player() === player));
exports.contenders = contenders;
const landTotals = new WeakMap();
const landIn = (landMasses) => {
    const world = (0, currentWorld_1.default)(landMasses);
    if (world === null) {
        return 0;
    }
    if (!landTotals.has(world)) {
        landTotals.set(world, landMasses
            .entries()
            .flatMap((landMass) => landMass.tiles())
            .filter((tile) => tile.isLand()).length);
    }
    return landTotals.get(world);
};
const people = (player, game) => game.cities
    .getByPlayer(player)
    .reduce((total, city) => total + game.cityGrowth.getByCity(city).size(), 0);
/** The shares of the world's land and of its people that are `player`'s. */
const sharesOf = (player, game) => {
    const everybody = game.cities
        .filter((city) => !city.destroyed())
        .reduce((total, city) => total + game.cityGrowth.getByCity(city).size(), 0);
    return [
        (0, score_1.landHeld)(player, game) / Math.max(1, landIn(game.landMasses)),
        people(player, game) / Math.max(1, everybody),
    ];
};
exports.sharesOf = sharesOf;
const dominates = (player, game) => (0, exports.sharesOf)(player, game).every((share) => share >= exports.DOMINATION);
exports.dominates = dominates;
/** Whether a city of `player`'s, or all of them together, has the culture to win. */
const winsByCulture = (player, game) => game.cities
    .getByPlayer(player)
    .some((city) => (0, borders_1.cultureOf)(city, game) >= exports.CITY_CULTURE) ||
    (0, standing_2.empireCulture)(player, game) >=
        (0, worldSize_1.worldSizeOf)((0, currentWorld_1.default)(game.landMasses)).cultureToWin;
exports.winsByCulture = winsByCulture;
/**
 * Who stands for election: `host`, who founded the United Nations, and whoever has a quarter of the land or of the people; with
 *  one alone, whoever else has the most people too.
 */
const candidates = (host, game) => {
    const players = (0, exports.contenders)(game), standing = players.filter((player) => player === host ||
        (0, exports.sharesOf)(player, game).some((share) => share >= exports.STANDS_WITH));
    if (standing.length > 1) {
        return standing;
    }
    const [rival] = players
        .filter((player) => !standing.includes(player))
        .sort((a, b) => people(b, game) - people(a, game));
    return rival === undefined ? standing : [...standing, rival];
};
exports.candidates = candidates;
/**
 * Whom `voter` votes for: itself if it stands, or whichever it thinks the best of, if it's at least polite to them and not
 *  at war with them; between two it thinks as well of, whoever has the most culture. Nobody, if there's none such. Nor a
 *  person who isn't standing, whose mind isn't the game's to make up: whoever they've said, or nobody.
 */
const voteOf = (voter, standing, game, turn = null) => {
    var _a, _b, _c, _d;
    if (standing.includes(voter)) {
        return voter;
    }
    if ((0, isHuman_1.default)(voter, game.clients)) {
        const said = (_a = game
            .extension(Vote_1.votes)
            .entries()
            .find((vote) => vote.voter() === voter && vote.turn() === turn)) === null || _a === void 0 ? void 0 : _a.candidate();
        return (_b = standing.find((player) => player === said)) !== null && _b !== void 0 ? _b : null;
    }
    const dependencies = {
        interactionRegistry: game.interactions,
    };
    return ((_d = (_c = standing
        .filter((player) => !(0, standing_1.atWar)(dependencies, voter, player))
        .map((player) => [
        player,
        (0, attitude_1.attitudeOf)(game, voter, player),
        (0, standing_2.empireCulture)(player, game),
    ])
        .filter(([, attitude]) => attitude < 0)
        .sort(([, attitude, culture], [, otherAttitude, otherCulture]) => attitude - otherAttitude || otherCulture - culture)[0]) === null || _c === void 0 ? void 0 : _c[0]) !== null && _d !== void 0 ? _d : null);
};
exports.voteOf = voteOf;
/** Who `votes` elect: whoever has more than half of all there could be. */
const electedBy = (votes) => {
    var _a;
    return (_a = votes.find((candidate) => candidate !== null &&
        votes.filter((vote) => vote === candidate).length * 2 > votes.length)) !== null && _a !== void 0 ? _a : null;
};
exports.electedBy = electedBy;
/** The United Nations, while they stand. */
const unitedNationsIn = ({ wonders, }) => {
    var _a;
    return (_a = wonders
        .entries()
        .find((wonder) => wonder instanceof Wonders_1.UnitedNations && !wonder.city().destroyed())) !== null && _a !== void 0 ? _a : null;
};
exports.unitedNationsIn = unitedNationsIn;
/** Who stands for election on `turn`: nobody, when none was called for then or the United Nations are lost. */
const standingOn = (turn, game) => {
    const [current] = game.extension(Elections_1.elections).entries(), wonder = (0, exports.unitedNationsIn)(game);
    if ((current === null || current === void 0 ? void 0 : current.held()) !== turn || wonder === null) {
        return [];
    }
    // Their founder can have been put out of the game since it was called.
    const players = (0, exports.contenders)(game), host = [current.founder(), wonder.city().player()].find((player) => players.includes(player));
    return host === undefined ? [] : (0, exports.candidates)(host, game);
};
exports.standingOn = standingOn;
/** Every vote cast on a turn the United Nations vote, `null` for one for nobody: none at all, when they don't. */
const votesOn = (turn, game) => {
    const standing = (0, exports.standingOn)(turn, game);
    return standing.length === 0
        ? []
        : (0, exports.contenders)(game).map((voter) => (0, exports.voteOf)(voter, standing, game, turn));
};
exports.votesOn = votesOn;
/** Who the United Nations elect, on a turn they vote: `null` when nobody is, or there's no vote. */
const elected = (turn, game) => (0, exports.electedBy)((0, exports.votesOn)(turn, game));
exports.elected = elected;
//# sourceMappingURL=victory.js.map