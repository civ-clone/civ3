"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.treatyPartner = exports.isHarmless = void 0;
const nationality_1 = require("./nationality");
const TileImprovements_1 = require("../../world/TileImprovements");
const Types_1 = require("../Types");
const NonCombatant_1 = require("@civ-clone/base-unit-trait-non-combatant/NonCombatant");
const treatyLevel_1 = require("@civ-clone/base-diplomacy/lib/treatyLevel");
const military_1 = require("../../mobilisation/lib/military");
const traits_1 = require("@civ-clone/core-unit/traits");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
/** Whether nobody minds `unit` on their land: one that doesn't fight, which guns do, though they have no attack. */
const isHarmless = (unit) => unit.hasTrait(NonCombatant_1.default) &&
    !(0, military_1.isFightingUnit)(unit.sourceClass());
exports.isHarmless = isHarmless;
const treatyPartner = (unit, tile, interactionRegistry, tileImprovementRegistry, workedTileRegistry, holderOf = TileOwner_1.holderOf) => {
    const onLand = (0, traits_1.isA)(unit, Types_1.Land);
    // Nobody can say whose it is, to complain of it.
    if ((0, nationality_1.hidesNationality)(unit)) {
        return null;
    }
    if ((!onLand && !(0, traits_1.isA)(unit, Types_1.Naval)) || (0, exports.isHarmless)(unit)) {
        return null;
    }
    const holder = holderOf(tile);
    // Without borders, a ship trespasses on nobody's.
    if (holder === null && !onLand) {
        return null;
    }
    const workedTile = holder === null ? workedTileRegistry.getByTile(tile) : null;
    if (holder === null && workedTile === null) {
        return null;
    }
    const partner = holder !== null && holder !== void 0 ? holder : workedTile.city().player();
    if (partner === unit.player() ||
        !(0, treatyLevel_1.hasTreatyLevel)({ interactionRegistry }, unit.player(), partner, treatyLevel_1.TreatyLevel.Peace) ||
        (holder === null &&
            !tileImprovementRegistry
                .getByTile(tile)
                .some((improvement) => [TileImprovements_1.Irrigation, TileImprovements_1.Mine, TileImprovements_1.Railroad, TileImprovements_1.Road].some((Improvement) => improvement instanceof Improvement)))) {
        return null;
    }
    return partner;
};
exports.treatyPartner = treatyPartner;
exports.default = exports.treatyPartner;
//# sourceMappingURL=treatyPartner.js.map