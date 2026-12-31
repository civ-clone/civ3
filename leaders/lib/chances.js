"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.scientificLeaderChance = exports.militaryLeaderChance = exports.SCIENTIFIC_WITH_TRAIT = exports.SCIENTIFIC = exports.MILITARY_WITH_EPIC = exports.MILITARY = void 0;
const rank_1 = require("../../unit/lib/rank");
const buildings_1 = require("../../city-improvement/lib/buildings");
const hasCivilizationTrait_1 = require("../../civilization/lib/hasCivilizationTrait");
/** How often an elite unit's win makes a military leader, attacking and defending, and with the Wonder that helps. */
exports.MILITARY = { attacking: 1 / 16, defending: 1 / 32 };
exports.MILITARY_WITH_EPIC = { attacking: 1 / 12, defending: 1 / 24 };
/** How often being the first in the world to learn an advance makes a scientific one, and for the Scientific. */
exports.SCIENTIFIC = 0.03;
exports.SCIENTIFIC_WITH_TRAIT = 0.05;
const epics = buildings_1.allBuildings.filter(({ moreLeaders }) => moreLeaders);
const militaryLeaderChance = (winner, attacking, game) => (0, rank_1.rankOf)(winner, game) < rank_1.ELITE
    ? 0
    : (epics.some((entry) => (0, buildings_1.playerHas)(winner.player(), entry, game) !== null)
        ? exports.MILITARY_WITH_EPIC
        : exports.MILITARY)[attacking ? 'attacking' : 'defending'];
exports.militaryLeaderChance = militaryLeaderChance;
const scientificLeaderChance = (player) => (0, hasCivilizationTrait_1.default)(player, 'scientific')
    ? exports.SCIENTIFIC_WITH_TRAIT
    : exports.SCIENTIFIC;
exports.scientificLeaderChance = scientificLeaderChance;
//# sourceMappingURL=chances.js.map