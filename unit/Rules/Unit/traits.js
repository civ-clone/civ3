"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.traitsOf = exports.TRAIT_RULE_PREFIX = void 0;
const Units_1 = require("../../Units");
const unitTable_1 = require("../../unitTable");
const Types_1 = require("../../Types");
const UnitTraits_1 = require("@civ-clone/core-unit/Rules/UnitTraits");
const Carries_1 = require("@civ-clone/base-unit-trait-carries/Carries");
const CoastBound_1 = require("@civ-clone/base-unit-trait-coast-bound/CoastBound");
const DetectsSubmerged_1 = require("@civ-clone/base-unit-trait-detects-submerged/DetectsSubmerged");
const Detonates_1 = require("@civ-clone/base-unit-trait-detonates/Detonates");
const Fortifies_1 = require("@civ-clone/base-unit-trait-fortifies/Fortifies");
const FoundsCities_1 = require("@civ-clone/base-unit-trait-founds-cities/FoundsCities");
const IgnoresZoneOfControl_1 = require("@civ-clone/base-unit-trait-ignores-zone-of-control/IgnoresZoneOfControl");
const Interceptor_1 = require("@civ-clone/base-unit-trait-interceptor/Interceptor");
const NonCombatant_1 = require("@civ-clone/base-unit-trait-non-combatant/NonCombatant");
const Submerged_1 = require("@civ-clone/base-unit-trait-submerged/Submerged");
const Terraforms_1 = require("@civ-clone/base-unit-trait-terraforms/Terraforms");
/** The prefix of every trait declaration's id: `civ3-unit:unit/trait/<Unit>/<Trait>`. */
exports.TRAIT_RULE_PREFIX = 'civ3-unit:unit/trait';
const isLand = ({ unit }) => Object.prototype.isPrototypeOf.call(Types_1.Land, unit), 
// What each unit can do that the table has no number for.
own = new Map([
    [Units_1.Settlers, [FoundsCities_1.default]],
    [Units_1.Workers, [Terraforms_1.default]],
    [Units_1.TacticalNuclear, [Detonates_1.default]],
    [Units_1.Nuclear, [Detonates_1.default]],
    // May attack a tile holding only aircraft.
    [Units_1.Fighter, [Interceptor_1.default]],
    [Units_1.JetFighter, [Interceptor_1.default]],
    [Units_1.F15, [Interceptor_1.default]],
    [Units_1.StealthFighter, [Interceptor_1.default]],
    // May not attack a tile of land, and is seen only by what detects it (`Seen`).
    [Units_1.Submarine, [Submerged_1.default]],
    [Units_1.NuclearSubmarine, [Submerged_1.default]],
]), 
// What each ship that doesn't carry land units has room for.
carried = new Map([
    [Units_1.Carrier, Types_1.Air],
    [Units_1.NuclearSubmarine, Units_1.TacticalNuclear],
]);
/** What `entry`'s unit can do beyond what its domain (`Land`, `Naval`, `Air`) gives it. */
const traitsOf = (entry) => {
    var _a, _b, _c, _d;
    return [
        // Nothing stops a unit walking past an enemy here: at most it is shot at as it goes.
        IgnoresZoneOfControl_1.default,
        ...(isLand(entry) ? [Fortifies_1.default] : []),
        // Never attacks or captures: artillery included, which only bombards.
        // An army's attack is its members'.
        ...(entry.attack === 0 && entry.unit !== Units_1.ArmyUnit ? [NonCombatant_1.default] : []),
        ...(((_a = entry.abilities) === null || _a === void 0 ? void 0 : _a.includes('sinksInSea')) ? [CoastBound_1.default] : []),
        ...(((_b = entry.abilities) === null || _b === void 0 ? void 0 : _b.includes('detectsInvisible')) ? [DetectsSubmerged_1.default] : []),
        ...(entry.carries === undefined
            ? []
            : [new Carries_1.default((_c = carried.get(entry.unit)) !== null && _c !== void 0 ? _c : Types_1.Land)]),
        ...((_d = own.get(entry.unit)) !== null && _d !== void 0 ? _d : []),
    ];
};
exports.traitsOf = traitsOf;
const getRules = () => unitTable_1.unitTable.flatMap((entry) => (0, UnitTraits_1.unitTraits)(exports.TRAIT_RULE_PREFIX, entry.unit, ...(0, exports.traitsOf)(entry)));
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=traits.js.map