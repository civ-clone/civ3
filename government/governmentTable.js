"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.governmentEntry = exports.governmentTable = void 0;
const Governments_1 = require("./Governments");
const Advances_1 = require("../science/Advances");
/** Every government, in the order the game lists them. */
exports.governmentTable = [
    {
        government: Governments_1.Anarchy,
        corruption: 'catastrophic',
        hurriesWith: 'nothing',
        warWeariness: 'none',
        freeUnits: [0, 0, 0],
        allUnitsFree: true,
        unitCost: 1,
        militaryPolice: 0,
        draft: 0,
        workRate: 0.5,
        assimilation: 1,
        tilePenalty: true,
    },
    {
        government: Governments_1.Despotism,
        corruption: 'rampant',
        hurriesWith: 'citizens',
        warWeariness: 'none',
        freeUnits: [4, 4, 4],
        unitCost: 1,
        militaryPolice: 2,
        draft: 2,
        workRate: 1,
        assimilation: 1,
        tilePenalty: true,
    },
    {
        government: Governments_1.Monarchy,
        advance: Advances_1.Monarchy,
        corruption: 'problematic',
        hurriesWith: 'gold',
        warWeariness: 'none',
        freeUnits: [2, 4, 8],
        unitCost: 1,
        militaryPolice: 3,
        draft: 2,
        workRate: 1,
        assimilation: 2,
    },
    {
        government: Governments_1.Communism,
        advance: Advances_1.Communism,
        corruption: 'communal',
        hurriesWith: 'citizens',
        warWeariness: 'none',
        freeUnits: [6, 6, 6],
        unitCost: 1,
        militaryPolice: 4,
        draft: 2,
        workRate: 1,
        assimilation: 4,
    },
    {
        government: Governments_1.Republic,
        advance: Advances_1.TheRepublic,
        corruption: 'nuisance',
        hurriesWith: 'gold',
        warWeariness: 'low',
        freeUnits: [1, 3, 4],
        unitCost: 2,
        militaryPolice: 0,
        draft: 1,
        workRate: 1,
        assimilation: 2,
        commerceBonus: true,
    },
    {
        government: Governments_1.Democracy,
        advance: Advances_1.Democracy,
        corruption: 'minimal',
        hurriesWith: 'gold',
        warWeariness: 'high',
        freeUnits: [0, 0, 0],
        unitCost: 1,
        militaryPolice: 0,
        draft: 1,
        workRate: 1.5,
        assimilation: 4,
        commerceBonus: true,
    },
    {
        government: Governments_1.Fascism,
        advance: Advances_1.Fascism,
        corruption: 'nuisance',
        hurriesWith: 'citizens',
        warWeariness: 'none',
        freeUnits: [4, 7, 10],
        unitCost: 1,
        militaryPolice: 4,
        draft: 2,
        workRate: 2,
        assimilation: 2,
        resettles: true,
        xenophobic: true,
    },
    {
        government: Governments_1.Feudalism,
        advance: Advances_1.Feudalism,
        corruption: 'problematic',
        hurriesWith: 'citizens',
        warWeariness: 'low',
        freeUnits: [5, 2, 1],
        unitCost: 3,
        militaryPolice: 3,
        draft: 2,
        workRate: 1,
        assimilation: 3,
    },
];
const byGovernment = new Map(exports.governmentTable.map((entry) => [entry.government, entry]));
/**
 * What the rules say of `government`, a government or its class; Anarchy's for `null` (a player with none yet), and for
 *  one the table doesn't have.
 */
const governmentEntry = (government) => {
    var _a;
    return (_a = (government === null
        ? undefined
        : byGovernment.get((typeof government === 'function'
            ? government
            : government.constructor)))) !== null && _a !== void 0 ? _a : exports.governmentTable[0];
};
exports.governmentEntry = governmentEntry;
exports.default = exports.governmentTable;
//# sourceMappingURL=governmentTable.js.map