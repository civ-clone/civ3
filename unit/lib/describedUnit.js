"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.describedUnit = void 0;
const Units_1 = require("../Units");
const Types_1 = require("../Types");
/** Said by the rule that has them fire on whoever passes (`Rules/Unit/zoneShots`), and not by the unit. */
const saidElsewhere = ['controlsZone'];
/** What `entry`'s unit can do beyond its numbers, and what it can't, as its rules describe it for the Civilopedia. */
const describedUnit = (entry) => {
    const { abilities = [], airDefence, bombard, extraHitPoints, nuclearRange, operationalRange, population, unit, } = entry;
    return [
        ...(bombard === undefined
            ? []
            : bombard.range === 0
                ? [{ type: 'bombards_in_defence', value: bombard.strength }]
                : [
                    {
                        type: 'bombards',
                        value: bombard.strength,
                        range: bombard.range,
                        rate: bombard.rate,
                    },
                ]),
        ...(airDefence === undefined
            ? []
            : [{ type: 'shoots_aircraft', value: airDefence }]),
        ...(operationalRange === undefined
            ? []
            : [
                {
                    // Paratroopers' is how far they drop, and a Helicopter's how far it takes somebody.
                    type: unit.prototype instanceof Types_1.Land
                        ? 'drops'
                        : unit === Units_1.Helicopter
                            ? 'lifts'
                            : 'flies_missions',
                    value: operationalRange,
                },
            ]),
        ...(nuclearRange === undefined
            ? []
            : [
                // No number for one that reaches the whole world: a page can't be sent an infinite one.
                Number.isFinite(nuclearRange)
                    ? { type: 'nuclear_strike', value: nuclearRange }
                    : { type: 'nuclear_strike', reach: 'world' },
            ]),
        ...(extraHitPoints === undefined
            ? []
            : [{ type: 'extra_hit_points', value: extraHitPoints }]),
        ...(population === undefined
            ? []
            : [{ type: 'takes_citizens', value: population }]),
        ...abilities
            .filter((ability) => !saidElsewhere.includes(ability))
            .map((ability) => ({ type: 'unit_ability', ability })),
    ].map((fields) => ({ ...fields, subject: unit }));
};
exports.describedUnit = describedUnit;
exports.default = exports.describedUnit;
//# sourceMappingURL=describedUnit.js.map