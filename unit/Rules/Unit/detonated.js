"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.UNITS_KILLED = exports.FALLOUT = void 0;
const nuclear_1 = require("../../../bombard/lib/nuclear");
const Build_1 = require("@civ-clone/core-city-build/Rules/Build");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const TileImprovements_1 = require("../../../world/TileImprovements");
const Unit_1 = require("@civ-clone/core-unit/Unit");
const detonatedRules_1 = require("@civ-clone/base-unit-lifecycle/lib/detonatedRules");
const unitTable_1 = require("../../unitTable");
/** How likely each tile of land there without a city is to be polluted. */
exports.FALLOUT = 2 / 3;
/** How likely each unit there is to die. One aboard a ship is lost with it too, and an army lives or dies as one. */
exports.UNITS_KILLED = 1 / 2;
/**
 * A nuclear weapon kills each unit on its tile and those around it one time in two, and half the people of any city there, and
 *  pollutes the land. A missile defence may stop it. Nobody makes one before the Manhattan Project, and then everybody can.
 */
const getRules = (game) => [
    ...(0, detonatedRules_1.default)('civ3-unit', {
        cityGrowthRegistry: game.cityGrowth,
        cityRegistry: game.cities,
        engine: game.engine,
        randomNumberGenerator: game.rng,
        ruleRegistry: game.rules,
        tileImprovementRegistry: game.tileImprovements,
        unitRegistry: game.units,
    }, {
        sparesUnits: () => false,
        Pollution: TileImprovements_1.Pollution,
        falloutChance: exports.FALLOUT,
        unitChance: exports.UNITS_KILLED,
        vetoes: (unit, tile) => {
            if (!(0, nuclear_1.isStopped)(unit, tile, game)) {
                return false;
            }
            // Told before the detonation is, so that nobody hears of an attack that came to nothing.
            game.engine.emit('unit:nuclear-stopped', unit);
            return true;
        },
    }),
    new Build_1.Build('civ3-unit:city/build/nuclear-weapons', Unit_1.default, new Criterion_1.default((city, BuildItem) => {
        var _a;
        return ((_a = (0, unitTable_1.unitEntry)(BuildItem)) === null || _a === void 0 ? void 0 : _a.nuclearRange) !==
            undefined;
    }), new Effect_1.default(() => new Criterion_1.default(() => (0, nuclear_1.nuclearWeaponsAllowed)(game)))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=detonated.js.map