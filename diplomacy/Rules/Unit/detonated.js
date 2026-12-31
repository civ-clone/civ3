"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Detonated_1 = require("@civ-clone/base-unit-action-nuclear-attack/Rules/Detonated");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const Never_1 = require("@civ-clone/core-diplomacy/Expiries/Never");
const Vendetta_1 = require("@civ-clone/library-diplomacy/Declarations/Vendetta");
const breakPeace_1 = require("../../../unit/lib/breakPeace");
const holds_1 = require("@civ-clone/library-diplomacy/lib/holds");
const getRules = (dependencies, sparesUnits = () => false, 
// Whether the missile was stopped before it went off.
isStopped = () => false, 
// Told whom it hit, or was sent at, and where.
struck = () => { }) => [
    new Detonated_1.default('civ3-diplomacy:unit/detonated/vendetta', new High_1.default(), new Effect_1.default((unit, tile) => {
        const attacker = unit.player(), 
        // One that is stopped was still sent at somebody, but did nothing to whoever is near them.
        area = isStopped(unit, tile) ? [tile] : [tile, ...tile.getNeighbours()], victims = new Set(area
            .filter((areaTile) => {
            const city = dependencies.cityRegistry.getByTile(areaTile);
            return city === null || !sparesUnits(city);
        })
            .flatMap((areaTile) => {
            const city = dependencies.cityRegistry.getByTile(areaTile);
            return [
                ...(city === null ? [] : [city.player()]),
                ...dependencies.unitRegistry
                    .getByTile(areaTile)
                    .map((victim) => victim.player()),
            ];
        }));
        victims.delete(attacker);
        victims.forEach((victim) => {
            // Everybody caught in it was attacked, not only whoever it was aimed at.
            (0, breakPeace_1.endPeace)(attacker, victim, dependencies.interactionRegistry);
            if (!(0, holds_1.hasVendetta)(victim, attacker, dependencies.interactionRegistry)) {
                dependencies.interactionRegistry.register(new Vendetta_1.default(victim, attacker, new Never_1.default(), dependencies.ruleRegistry));
            }
        });
        struck(attacker, [...victims], area);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=detonated.js.map