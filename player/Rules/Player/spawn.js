"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.startingUnits = void 0;
const Units_1 = require("../../../unit/Units");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Spawn_1 = require("@civ-clone/core-player/Rules/Spawn");
const civilizationTable_1 = require("../../../civilization/civilizationTable");
const hasCivilizationTrait_1 = require("../../../civilization/lib/hasCivilizationTrait");
const isHuman_1 = require("../../../difficulty/isHuman");
const level_1 = require("../../../difficulty/level");
const spawnUnits_1 = require("@civ-clone/base-player/lib/spawnUnits");
/**
 * What a civilization starts with: Settlers, Workers and, if it is expansionist, a Scout. The computer players have more
 *  on the harder levels.
 */
const startingUnits = (player, { clients, difficulty }) => {
    const { startingAttackers, startingDefenders, startingSettlers, startingWorkers, } = (0, level_1.levelNumbers)(difficulty), units = (0, isHuman_1.default)(player, clients)
        ? []
        : [
            [Units_1.Settlers, startingSettlers],
            [Units_1.Workers, startingWorkers],
            [Units_1.Spearman, startingDefenders],
            [Units_1.Warrior, startingAttackers],
        ];
    return [
        Units_1.Settlers,
        Units_1.Workers,
        ...((0, hasCivilizationTrait_1.default)(player, 'expansionist') ? [Units_1.Scout] : []),
        ...units.flatMap(([UnitType, count]) => new Array(count).fill(UnitType)),
    ];
};
exports.startingUnits = startingUnits;
const getRules = (game) => [
    new Spawn_1.default('civ3-player:player/spawn/starting-units', new Effect_1.default((player, tile) => {
        (0, spawnUnits_1.default)(player, tile, (0, exports.startingUnits)(player, game), game.rules);
    })),
    // What its civilization knows from the start.
    new Spawn_1.default('civ3-player:player/spawn/starting-advances', new Effect_1.default((player) => {
        var _a, _b, _c;
        const research = game.playerResearch.getByPlayer(player);
        ((_c = (_b = (0, civilizationTable_1.civilizationEntry)((_a = player.civilization()) === null || _a === void 0 ? void 0 : _a.constructor)) === null || _b === void 0 ? void 0 : _b.advances) !== null && _c !== void 0 ? _c : []).forEach((advance) => research.addAdvance(advance, { starting: true }));
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=spawn.js.map