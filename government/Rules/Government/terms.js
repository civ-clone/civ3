"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.terms = void 0;
const governmentTable_1 = require("../../governmentTable");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const GovernmentTerms_1 = require("@civ-clone/base-government-terms/Rules/GovernmentTerms");
/**
 * About what a government loses of each city's commerce for each tile it is from the capital, for a computer player to
 *  weigh them by: what is lost in play is `city/lib/corruption`'s to say.
 */
const lostPerTile = {
    minimal: 0.01,
    nuisance: 0.015,
    problematic: 0.02,
    rampant: 0.03,
    catastrophic: 0.06,
    communal: 0.02,
};
/** Communism's cities lose the same wherever they are: as if they were this far away. */
const COMMUNAL_DISTANCE = 8;
const warWeariness = { none: 0, low: 0.5, high: 1 };
/** What a government does, from the table of them, for the computer players to compare. No rule of play asks. */
const terms = (GovernmentType) => {
    const entry = (0, governmentTable_1.governmentEntry)(GovernmentType), [town, city, metropolis] = entry.freeUnits;
    return {
        freeUnits: (size) => entry.allUnitsFree
            ? Infinity
            : size > 12
                ? metropolis
                : size > 6
                    ? city
                    : town,
        unitSupportCost: entry.unitCost,
        martialLaw: { maximumUnits: entry.militaryPolice, perUnit: 1 },
        militaryUnhappiness: { perUnit: warWeariness[entry.warWeariness], free: 0 },
        tradeBonus: entry.commerceBonus ? 1 : 0,
        tilePenalty: entry.tilePenalty ? { threshold: 2, amount: 1 } : null,
        corruption: {
            perDistance: lostPerTile[entry.corruption],
            fixedDistance: entry.corruption === 'communal' ? COMMUNAL_DISTANCE : null,
        },
        noUnhappiness: false,
        science: 1,
    };
};
exports.terms = terms;
const getRules = () => [
    new GovernmentTerms_1.default('civ3-government:government/terms', new Effect_1.default(exports.terms)),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=terms.js.map