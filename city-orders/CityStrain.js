"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formerStrains = exports.TURNS_SWAYED = exports.TURNS_A_CITIZEN = exports.cityStrains = exports.CityStrainRegistry = exports.CityStrain = void 0;
// Moved to base-city-strain: this path re-exports the same classes.
const CityStrain_1 = require("@civ-clone/base-city-strain/CityStrain");
const Extension_1 = require("@civ-clone/core-game/Extension");
var CityStrain_2 = require("@civ-clone/base-city-strain/CityStrain");
Object.defineProperty(exports, "CityStrain", { enumerable: true, get: function () { return CityStrain_2.CityStrain; } });
Object.defineProperty(exports, "CityStrainRegistry", { enumerable: true, get: function () { return CityStrain_2.CityStrainRegistry; } });
Object.defineProperty(exports, "cityStrains", { enumerable: true, get: function () { return CityStrain_2.cityStrains; } });
/** For how many turns each citizen spent or drafted makes one of those left unhappy. */
exports.TURNS_A_CITIZEN = 20;
/**
 * For how many turns those a rival's propaganda won over in vain are unhappy. Ours: players who tested the original's
 *  espionage found that they are for a while, and not for how long.
 */
exports.TURNS_SWAYED = 5;
/**
 * The name games saved before the move kept them under: what those have goes in with the rest, and nothing is kept here.
 */
exports.formerStrains = (0, Extension_1.defineExtension)('civ3-city-orders:strain', {
    create: (game) => ({
        entries: () => [],
        register: (...strains) => {
            // One from before there was propaganda has neither of these.
            strains.forEach((strain) => {
                var _a, _b;
                return Object.assign(strain, {
                    _swayed: (_a = strain['_swayed']) !== null && _a !== void 0 ? _a : 0,
                    _swayedTurns: (_b = strain['_swayedTurns']) !== null && _b !== void 0 ? _b : 0,
                });
            });
            game.extension(CityStrain_1.cityStrains).register(...strains);
        },
    }),
    disposition: 'state',
});
exports.default = CityStrain_1.default;
//# sourceMappingURL=CityStrain.js.map