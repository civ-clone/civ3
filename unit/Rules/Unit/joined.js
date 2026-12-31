"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const joinableCity_1 = require("@civ-clone/base-unit-action-join-city/joinableCity");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Actions_1 = require("../../Actions");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const Units_1 = require("../../Units");
const growthLimit_1 = require("../../../city-improvement/lib/growthLimit");
/** Workers may join a city too. Settlers are two people: `JoinCity` adds the first, and this the other, while the city has the room. */
const getRules = (game) => [
    // Settlers' own is with their founding of cities (`action.ts`).
    new Action_1.default('civ3-unit:unit/action/workers-join-city', new Criterion_1.default((unit) => unit instanceof Units_1.Workers), new Criterion_1.default((unit, to, from = unit.tile()) => to === from &&
        (0, joinableCity_1.default)(unit, from, game.cities, game.rules) !== null), new Effect_1.default((unit, to, from = unit.tile()) => new Actions_1.JoinCity(from, to, unit, (0, joinableCity_1.default)(unit, from, game.cities, game.rules), game.rules, game.cityGrowth))),
    new Moved_1.default('civ3-unit:unit/moved/second-settler', new Criterion_1.default((unit, action) => unit instanceof Units_1.Settlers && action instanceof Actions_1.JoinCity), new Effect_1.default((unit, action) => {
        const city = game.cities.getByTile(action.from()), growth = city === null ? null : game.cityGrowth.getByCity(city);
        if (growth === null || (0, growthLimit_1.default)(growth, game) !== null) {
            return;
        }
        const stored = growth.progress().value();
        growth.grow();
        growth.progress().set(stored, 'join-city');
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=joined.js.map