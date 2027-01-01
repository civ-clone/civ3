"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.favouredBy = void 0;
const Types_1 = require("../../unit/Types");
const Units_1 = require("../../unit/Units");
const unitTable_1 = require("../../unit/unitTable");
const buildingTable_1 = require("../../city-improvement/buildingTable");
const capitalizationRules_1 = require("@civ-clone/base-city-improvement-capitalization/lib/capitalizationRules");
const is = (Type, UnitType) => Object.prototype.isPrototypeOf.call(Type, UnitType), has = (...values) => values.some((value) => (value !== null && value !== void 0 ? value : 0) > 0);
const ofUnit = (entry) => {
    const { attack, defence, unit } = entry;
    if (unit === Units_1.Settlers) {
        return ['settlers'];
    }
    if (unit === Units_1.Workers) {
        return ['workers'];
    }
    if (unit === Units_1.Scout || unit === Units_1.Explorer) {
        return ['exploration'];
    }
    if (is(Types_1.Naval, unit)) {
        return ['naval'];
    }
    if (is(Types_1.Air, unit)) {
        return ['air'];
    }
    if (!is(Types_1.Land, unit)) {
        return [];
    }
    // Guns mostly can't attack at all, and the Radar Artillery hardly.
    if (entry.bombard !== undefined && !has(attack)) {
        return ['artillery'];
    }
    // One that is as good at each is either.
    return [
        ...(has(attack) && attack >= defence ? ['offence'] : []),
        ...(has(defence) && defence >= attack ? ['defence'] : []),
    ];
};
const ofBuilding = (entry) => [
    ...(has(entry.growthStore, entry.growsPast) || entry.waterYield === 'food'
        ? ['growth']
        : []),
    ...(has(entry.shieldPercent) || entry.waterYield === 'shields'
        ? ['production']
        : []),
    ...(has(entry.content, entry.warWearinessPercent)
        ? ['happiness']
        : []),
    ...(has(entry.researchPercent) ? ['science'] : []),
    ...(has(entry.taxPercent) ||
        entry.waterYield === 'commerce' ||
        entry.trade !== undefined
        ? ['trade']
        : []),
    ...(has(entry.culture) ? ['culture'] : []),
];
const favoured = new Map([
    ...unitTable_1.unitTable.map((entry) => [entry.unit, ofUnit(entry)]),
    ...buildingTable_1.buildingTable.map((entry) => [entry.building, ofBuilding(entry)]),
]);
/** What whoever builds `item`, a unit or a building but no Wonder, is taken to favour. */
const favouredBy = (item) => { var _a; return (0, capitalizationRules_1.isCapitalization)(item) ? ['wealth'] : (_a = favoured.get(item)) !== null && _a !== void 0 ? _a : []; };
exports.favouredBy = favouredBy;
exports.default = exports.favouredBy;
//# sourceMappingURL=favours.js.map