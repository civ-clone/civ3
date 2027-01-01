"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const flips_1 = require("../../lib/flips");
const standing_1 = require("../../lib/standing");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Foreigners_1 = require("../../Foreigners");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Revolt_1 = require("@civ-clone/base-territory/Revolt");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const relations_1 = require("../../../government/lib/relations");
const governmentOf_1 = require("../../../government/lib/governmentOf");
const canGainCity_1 = require("@civ-clone/core-city/lib/canGainCity");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
/** Each turn: some who resist give up, some foreigners take their city's nationality, and a city may go over to a rival. */
const getRules = (game) => {
    const people = game.extension(Foreigners_1.foreigners), calm = (city) => {
        const resisting = people
            .getByCity(city)
            .filter((entry) => entry.resisting() > 0);
        if (resisting.length === 0) {
            return;
        }
        let tries = (0, flips_1.garrisonOf)(city, game).length;
        resisting.forEach((entry) => {
            const [, continued] = (0, standing_1.standingOf)((0, standing_1.empireCulture)(city.player(), game), (0, standing_1.empireCulture)(entry.player(), game)).resistance, harder = (0, relations_1.resistanceTo)((0, governmentOf_1.default)(city.player(), game).government, (0, governmentOf_1.default)(entry.player(), game).government), tried = Math.min(tries, entry.resisting());
            tries -= tried;
            entry.setResisting(entry.resisting() -
                Array.from({ length: tried }).filter(() => game.rng() * 100 >= continued + harder).length);
        });
        if (resisting.every((entry) => entry.resisting() === 0)) {
            game.engine.emit('city:resistance-ended', city);
        }
    }, 
    // Only once the city has been its owner's for longer than it was theirs, or there is no longer a civilization of
    //  theirs.
    settled = (entry) => game.turn.value() - entry.lostOn() > entry.held() ||
        game.cities.getByPlayer(entry.player()).length === 0, assimilate = (city, percent) => people
        .getByCity(city)
        .filter((entry) => entry.citizens() > entry.resisting())
        .filter(settled)
        .forEach((entry) => entry.setCitizens(entry.citizens() -
        Array.from({
            length: entry.citizens() - entry.resisting(),
        }).filter(() => game.rng() * 100 < percent).length)), revolt = (city) => {
        const rival = game.players
            .filter((player) => player !== city.player() && !(0, isBarbarian_1.default)(player))
            .find((player) => {
            const chance = (0, flips_1.chanceOfFlip)(city, player, game);
            return (chance > 0 &&
                // As a civilization limited to so many cities has no room for more.
                (0, canGainCity_1.canGainCity)(city, player, game.rules) &&
                game.rng() < chance);
        });
        if (rival !== undefined) {
            city.capture(rival, new Revolt_1.Revolt());
        }
    };
    return [
        new TurnStart_1.default('civ3-culture:player/turn-start/people', new Priorities_1.Low(), new Effect_1.default((player) => {
            const { assimilation } = (0, governmentOf_1.default)(player, game);
            game.cities
                .getByPlayer(player)
                .filter((city) => !city.destroyed())
                .forEach((city) => {
                calm(city);
                assimilate(city, assimilation);
                if (!(0, isBarbarian_1.default)(player)) {
                    revolt(city);
                }
            });
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turn-start.js.map