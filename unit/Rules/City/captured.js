"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Captured_1 = require("@civ-clone/core-city/Rules/Captured");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const Revolt_1 = require("@civ-clone/base-territory/Revolt");
/** A city that goes over to another civilization takes its garrison with it, and is known to its new owner. */
const getRules = ({ playerWorlds, units, }) => {
    const revolted = new Criterion_1.default((city, captor, loser, cause) => (0, Revolt_1.isRevolt)(cause));
    return [
        new Captured_1.default('civ3-unit:city/captured/garrison-lost', new High_1.default(), revolted, new Effect_1.default((city, captor, loser) => units
            .getByTile(city.tile())
            .filter((unit) => unit.player() === loser && !unit.destroyed())
            .forEach((unit) => unit.destroy(captor)))),
        // It can be far from anything its new owner has seen, and a city only works tiles its owner knows.
        new Captured_1.default('civ3-unit:city/captured/revolt-shows-the-city', new High_1.default(), revolted, new Effect_1.default((city, captor) => playerWorlds
            .filter((playerWorld) => playerWorld.player() === captor)
            .forEach((playerWorld) => playerWorld.register(city.tile(), ...city.tiles().entries())))),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=captured.js.map