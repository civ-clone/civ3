"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const capture_1 = require("../../lib/capture");
const nationOf_1 = require("../../lib/nationOf");
const breakPeace_1 = require("../../lib/breakPeace");
const Actions_1 = require("../../Actions");
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Destroyed_1 = require("@civ-clone/core-unit/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const Attack_1 = require("@civ-clone/base-unit-action-attack/Attack");
const CanEnter_1 = require("@civ-clone/core-unit/Rules/CanEnter");
const Foreigners_1 = require("../../../culture/Foreigners");
const Revolt_1 = require("@civ-clone/base-territory/Revolt");
/**
 * Whoever attacks units that can't defend themselves walks in among them and has them: Workers and guns that its player
 *  can use, and Settlers as Workers. They stay what they were, so they work half as fast and cost nothing to keep.
 */
const getRules = (game) => {
    const canEnter = (0, CanEnter_1.canEnterCriterion)(game.rules);
    return [
        new Attack_1.Unopposed('civ3-unit:unit/unopposed/capture', new Criterion_1.default((unit, defender, action) => (0, capture_1.canCapture)(unit) &&
            !action.to().isWater() &&
            // Whoever takes a city has those in it with it.
            game.cities.getByTile(action.to()) === null &&
            (0, capture_1.isUndefended)(action.to(), unit.player(), game) &&
            canEnter.validate(unit, action.to(), action.from())), new Effect_1.default((unit, defender, action) => {
            // A battle would have ended the peace as it was fought.
            if ((0, breakPeace_1.hasEnemy)(action)) {
                (0, breakPeace_1.default)(unit, action, game.interactions, game.rules);
            }
            // Nor is it kept with anybody else who has somebody there.
            game.units
                .getByTile(action.to())
                .map((other) => other.player())
                .filter((other) => other !== unit.player())
                .forEach((other) => (0, breakPeace_1.endPeace)(unit.player(), other, game.interactions));
            (0, capture_1.captureAll)(unit, action.to(), game);
            unit.action(new Actions_1.Move(action.from(), action.to(), unit, game.rules));
            return true;
        })),
        new Captured_1.default('civ3-unit:city/captured/capture-units', new Priorities_1.High(), new Criterion_1.default((city, captor, loser, cause) => !(0, Revolt_1.isRevolt)(cause)), new Effect_1.default((city, captor) => {
            const by = game.units
                .getByTile(city.tile())
                .find((unit) => unit.player() === captor && (0, capture_1.canCapture)(unit));
            if (by !== undefined) {
                (0, capture_1.captureAll)(by, city.tile(), game);
            }
        })),
        new Destroyed_1.default('civ3-unit:unit/destroyed/forget-nation', new Effect_1.default((unit) => (0, nationOf_1.forgetNation)(unit, game))),
        // Those who join a city are foreign there too.
        new Moved_1.default('civ3-unit:unit/moved/foreigners-join-city', new Criterion_1.default((unit, action) => action instanceof Actions_1.JoinCity && (0, nationOf_1.isForeign)(unit, game)), new Effect_1.default((unit, action) => {
            const city = game.cities.getByTile(action.from());
            if (city === null) {
                return;
            }
            const people = game
                .extension(Foreigners_1.foreigners)
                .forPlayer(city, (0, nationOf_1.nationOf)(unit, game));
            people.setCitizens(people.citizens() + 1);
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=capture.js.map