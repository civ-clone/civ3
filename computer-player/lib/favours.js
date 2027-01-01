"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.favouredBy = void 0;
const unitTable_1 = require("../../unit/unitTable");
const buildingTable_1 = require("../../city-improvement/buildingTable");
const capitalizationRules_1 = require("@civ-clone/base-city-improvement-capitalization/lib/capitalizationRules");
const has = (...values) => values.some((value) => (value !== null && value !== void 0 ? value : 0) > 0);
const sorts = {
    offence: 'offence',
    defence: 'defence',
    artillery: 'artillery',
    exploration: 'exploration',
    cruiseMissile: 'artillery',
    bombing: 'air',
    airSuperiority: 'air',
    warship: 'naval',
    airlift: 'air',
    transport: 'naval',
    carrier: 'naval',
    missileCarrier: 'naval',
    workers: 'workers',
    settlers: 'settlers',
};
const ofUnit = ({ jobs }) => [
    ...new Set((jobs !== null && jobs !== void 0 ? jobs : []).flatMap((job) => { var _a; return (_a = sorts[job]) !== null && _a !== void 0 ? _a : []; })),
];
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