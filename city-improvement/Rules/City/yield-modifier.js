"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const buildings_1 = require("../../lib/buildings");
const Yields_1 = require("../../Yields");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Description_1 = require("@civ-clone/core-rule/Description");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const YieldModifier_1 = require("@civ-clone/core-city/Rules/YieldModifier");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const kinds = [
    [Yields_1.Gold, 'taxPercent'],
    [Yields_1.Research, 'researchPercent'],
    [Yields_1.Production, 'shieldPercent'],
];
/** The buildings that add `percent`: of the power plants, only the strongest. */
const adding = (active, percent) => {
    const all = active.filter(({ entry }) => { var _a; return ((_a = entry[percent]) !== null && _a !== void 0 ? _a : 0) > 0; }), plants = all
        .filter(({ entry }) => entry.powerPlant)
        .sort((a, b) => b.entry[percent] - a.entry[percent]);
    return all
        .filter(({ entry }) => !entry.powerPlant)
        .concat(plants.slice(0, 1));
};
/**
 * What a city's buildings add to its taxes, research and shields: each its percentage of what the city made without
 *  any of them, after corruption and waste. What each building is told to add is the total so far, rounded down, less
 *  what those before it added, so three halves of 1 come to 1 rather than nothing.
 */
const getRules = (table, game) => {
    const active = new WeakMap(), activeFor = (city, base) => {
        var _a;
        const known = (_a = active.get(base)) !== null && _a !== void 0 ? _a : (0, buildings_1.activeBuildings)(city, game);
        active.set(base, known);
        return known;
    };
    return kinds.map(([YieldType, percent]) => new YieldModifier_1.default(`civ3-city-improvement:city/yield-modifier/${YieldType.name}`, new Priorities_1.Low(), new Criterion_1.default((city, yields, base) => adding(activeFor(city, base), percent).length > 0), new Effect_1.default((city, yields, base) => {
        const made = (0, reduceYields_1.reduceYield)(base, YieldType);
        let total = 0, added = 0;
        return adding(activeFor(city, base), percent).flatMap(({ entry, source }) => {
            total += entry[percent];
            const value = Math.floor((made * total) / 100) - added;
            added += value;
            return value === 0
                ? []
                : [new YieldType(value, source.constructor.name)];
        });
    }), new Description_1.default(...table
        .filter((entry) => { var _a; return ((_a = entry[percent]) !== null && _a !== void 0 ? _a : 0) > 0; })
        .map((entry) => ({
        type: 'yield_percent',
        subject: entry.building,
        yield: YieldType,
        value: entry[percent] / 100,
        of: 'base',
        ...(entry.powerPlant
            ? {
                notWith: table
                    .filter((other) => other.powerPlant && other.building !== entry.building)
                    .map(({ building }) => building),
            }
            : {}),
    })))));
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield-modifier.js.map