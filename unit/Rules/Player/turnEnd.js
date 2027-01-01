"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.mightSink = exports.SEAFARING_SINKS = exports.SINKS = void 0;
const Terrains_1 = require("../../../world/Terrains");
const buildings_1 = require("../../../city-improvement/lib/buildings");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const LostAtSea_1 = require("@civ-clone/core-unit-transport/Rules/LostAtSea");
const TurnEnd_1 = require("@civ-clone/core-player/Rules/TurnEnd");
const hasCivilizationTrait_1 = require("../../../civilization/lib/hasCivilizationTrait");
const unitTable_1 = require("../../unitTable");
/** How likely a ship is to sink where it isn't safe, each turn it ends there, and one of a Seafaring civilization's. */
exports.SINKS = 1 / 2, exports.SEAFARING_SINKS = 1 / 4;
/** Whether `unit` could sink on `tile`, where it is unless another is given: the sea is safe for all the ships of a civilization that has `safeAtSea`. */
const mightSink = (unit, safeAtSea, tile = unit.tile()) => {
    var _a, _b;
    const terrain = tile.terrain(), abilities = (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.abilities) !== null && _b !== void 0 ? _b : [];
    return ((terrain instanceof Terrains_1.Sea &&
        !safeAtSea &&
        abilities.includes('sinksInSea')) ||
        (terrain instanceof Terrains_1.Ocean && abilities.includes('sinksInOcean')));
};
exports.mightSink = mightSink;
const getRules = (game) => [
    new TurnEnd_1.default('civ3-unit:player/turn-end/lost-at-sea', new Effect_1.default((player) => {
        const safeAtSea = (0, buildings_1.playerBuildings)(player, game).some(({ entry }) => entry.safeAtSea), chance = (0, hasCivilizationTrait_1.default)(player, 'seafaring')
            ? exports.SEAFARING_SINKS
            : exports.SINKS;
        [...game.units.getByPlayer(player)].forEach((unit) => {
            if (!unit.destroyed() &&
                (0, exports.mightSink)(unit, safeAtSea) &&
                game.rng() < chance) {
                game.rules.process(LostAtSea_1.default, unit);
            }
        });
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=turnEnd.js.map