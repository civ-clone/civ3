"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerTraits = exports.leaderTraits = void 0;
const Traits_1 = require("./Traits");
const civilizationTable_1 = require("./civilizationTable");
const TraitRegistry_1 = require("@civ-clone/core-civilization/TraitRegistry");
/**
 * How a computer player's leader behaves, from what the rules say of its civilization. The rules give only how ready it
 *  is to fight (`aggression`); how it settles and how it arms follow what the civilization is good at.
 */
const leaderTraits = ({ aggression, traits, }) => [
    aggression > 0 ? Traits_1.Aggressive : aggression < 0 ? Traits_1.Friendly : Traits_1.NormalAggression,
    traits.includes('expansionist') || traits.includes('seafaring')
        ? Traits_1.Expansionist
        : traits.includes('scientific') || traits.includes('religious')
            ? Traits_1.Perfectionist
            : Traits_1.NormalDevelopment,
    traits.includes('militaristic')
        ? Traits_1.Militaristic
        : traits.includes('scientific') || traits.includes('commercial')
            ? Traits_1.Civilized
            : Traits_1.NormalMilitarism,
];
exports.leaderTraits = leaderTraits;
const registerTraits = (traitRegistry = TraitRegistry_1.instance) => civilizationTable_1.civilizationTable.forEach((entry) => (0, exports.leaderTraits)(entry).forEach((TraitType) => traitRegistry.register(new TraitType(entry.leader))));
exports.registerTraits = registerTraits;
exports.default = exports.registerTraits;
//# sourceMappingURL=registerTraits.js.map