"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Types_1 = require("@civ-clone/library-unit/Types");
const RuleIds_1 = require("../../RuleIds");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const MakesContact_1 = require("./MakesContact");
const nationality_1 = require("../../../unit/lib/nationality");
const seen_1 = require("@civ-clone/base-unit-seen/lib/seen");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
/**
 * A unit meets whoever's land it's on, and whoever has a unit or a city next to it, on land or at sea. Nobody can tell
 *  whose a unit without a flag is, so it neither meets anybody nor is met, nor is a submarine that only one of the two
 *  sees; and what's in the air only passes over.
 */
const getRules = (dependencies) => {
    // One nobody else sees meets nobody by being there.
    const seen = (unit, by) => (0, seen_1.isSeenBy)(unit, by, dependencies.ruleRegistry);
    return [
        new MakesContact_1.default(RuleIds_1.CONTACT_RULE, new Criterion_1.default((unit) => !(unit instanceof Types_1.Air) && !(0, nationality_1.hidesNationality)(unit)), new Effect_1.default((unit) => {
            const holder = (0, TileOwner_1.holderOf)(unit.tile());
            return [
                ...(holder === null ? [] : [holder]),
                ...unit
                    .tile()
                    .getNeighbours()
                    .flatMap((tile) => {
                    const city = dependencies.cityRegistry.getByTile(tile);
                    return [
                        ...(city === null ? [] : [city.player()]),
                        ...dependencies.unitRegistry
                            .getByTile(tile)
                            .filter((other) => !(other instanceof Types_1.Air) &&
                            !(0, nationality_1.hidesNationality)(other) &&
                            seen(other, unit.player()))
                            .map((other) => other.player()),
                    ];
                }),
            ].filter((other) => seen(unit, other));
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=makes-contact.js.map