"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Engine_1 = require("@civ-clone/core-engine/Engine");
const UnitRegistry_1 = require("@civ-clone/core-unit/UnitRegistry");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Types_1 = require("../../../unit/Types");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Lost_1 = require("@civ-clone/core-city/Rules/Lost");
const traits_1 = require("@civ-clone/core-unit/traits");
// A player lost a city, taken or destroyed, told once as theirs: `city:lost` with the
//  city, whose loss it is, who took or destroyed it (or `null`), and whether the city is gone.
const getRules = (engine = Engine_1.instance, unitRegistry = UnitRegistry_1.instance) => [
    new Lost_1.default('civ3-city:city/lost/emit', new Effect_1.default((city, player, by, cause, destroyed) => {
        engine.emit('city:lost', city, player, by, destroyed);
    })),
    new Lost_1.default('civ3-city:city/lost/destroy-ships-and-aircraft', new Priorities_1.Low(), new Criterion_1.default((city, player, by, cause, destroyed) => destroyed), new Effect_1.default((city) => unitRegistry
        .getByTile(city.tile())
        .filter((unit) => !(0, traits_1.isA)(unit, Types_1.Land))
        // Not a defender whose defeat destroyed the city: the attacker's win destroyed it first (`unit`'s High
        //  `unit/defeated/emit-and-destroy`), and, like those that went with the city already, as it supported them, or
        //  with its player, it is no longer on the square.
        .forEach((unit) => {
        if (unit.destroyed()) {
            return;
        }
        unit.destroy();
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=lost.js.map