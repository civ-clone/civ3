"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Bombarded_1 = require("../Bombarded");
const Units_1 = require("../../../unit/Units");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Destroyed_1 = require("@civ-clone/core-unit/Rules/Destroyed");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const Struck_1 = require("../Struck");
const freeShots_1 = require("../../lib/freeShots");
const zoneShots_1 = require("../../../unit/Rules/Unit/zoneShots");
const battles_1 = require("../../../unit/lib/battles");
const airDefence_1 = require("../../lib/airDefence");
const drops_1 = require("../../../airborne/lib/drops");
const aircraft_1 = require("../../lib/aircraft");
const strike_1 = require("../../lib/strike");
const getRules = (game) => [
    new Bombarded_1.default('civ3-bombard:unit/bombarded/strike', new Effect_1.default((unit, tile, action) => {
        const from = unit.tile();
        battles_1.attacks.add(unit, game);
        const struck = (0, aircraft_1.isAircraft)(unit) && !(0, airDefence_1.default)(unit, tile, action, game)
            ? null
            : (0, strike_1.default)(unit, tile, action, game);
        if (struck !== null && struck.length > 0) {
            game.rules.process(Struck_1.default, unit, struck);
        }
        game.engine.emit('unit:bombarded', unit, from, tile, struck);
    })),
    // A missile is fired once.
    new Bombarded_1.default('civ3-bombard:unit/bombarded/spend-missile', new Low_1.default(), new Criterion_1.default((unit) => unit instanceof Units_1.CruiseMissile), new Effect_1.default((unit) => unit.destroy(null))),
    new Destroyed_1.default('civ3-bombard:unit/destroyed/forget-shots', new Effect_1.default((unit) => [freeShots_1.freeShots, airDefence_1.interceptions, drops_1.lifts, zoneShots_1.zoneShots].forEach((shots) => shots.forget(unit, game)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=bombarded.js.map