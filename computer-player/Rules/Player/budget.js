"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.LET_GO = void 0;
// How a computer player lives within its means. The shared computer players count what a unit costs its city in shields,
//  which is nothing here, so to them units are free. Ours, as how the original's decide isn't known.
const budget_1 = require("../../lib/budget");
const BuildWeight_1 = require("@civ-clone/base-leader-personality/Rules/Player/BuildWeight");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Actions_1 = require("../../../unit/Actions");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isHuman_1 = require("../../../difficulty/isHuman");
const orders_1 = require("../../lib/orders");
/** The most units one lets go in a turn. */
exports.LET_GO = 2;
const getRules = (game) => [
    // A city that lacks a defender still makes one: that is asked before what the leader favours is.
    new BuildWeight_1.default('civ3-computer-player:player/build-weight/within-budget', new Criterion_1.default((player, item) => (0, budget_1.isFighterType)(item)), new Criterion_1.default((player) => (0, budget_1.overBudget)(player, game) > 0), new Effect_1.default(() => 0)),
    // Each goes towards what the city it's in is making.
    new TurnStart_1.default('civ3-computer-player:player/turn-start/let-units-go', new Priorities_1.Low(), new Criterion_1.default((player) => !(0, isBarbarian_1.default)(player) && !(0, isHuman_1.default)(player, game.clients)), new Effect_1.default((player) => {
        for (let gone = 0; gone < exports.LET_GO; gone++) {
            // Who can be spared changes as each goes. One with no moves left can't be told to.
            if ((0, budget_1.overBudget)(player, game) <= 0 ||
                !(0, budget_1.spareUnits)(player, game).some((spare) => (0, orders_1.order)(spare, spare.tile(), Actions_1.Disband))) {
                return;
            }
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=budget.js.map