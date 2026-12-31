"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const TileImprovements_1 = require("../../../world/TileImprovements");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Types_1 = require("../../../unit/Types");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const structures_1 = require("../../lib/structures");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const enemies_1 = require("../../../bombard/lib/enemies");
/**
 * A Barricade stops the land units of whoever is at war with those whose land it is in, or whose colony it is on, whether
 *  or not anybody is there.
 */
const getRules = (game) => [
    new Moved_1.default('civ3-structures:unit/moved/barricade-stops', new Low_1.default(), new Criterion_1.default((unit, action) => unit instanceof Types_1.Land &&
        action.from() !== action.to() &&
        unit.tile() === action.to()), new Criterion_1.default((unit, action) => {
        var _a;
        const holder = (_a = (0, TileOwner_1.holderOf)(action.to())) !== null && _a !== void 0 ? _a : (0, structures_1.builderOn)(action.to(), game);
        return (holder !== null &&
            (0, enemies_1.default)(unit.player(), holder, game) &&
            game.tileImprovements
                .getByTile(action.to())
                .some((improvement) => improvement instanceof TileImprovements_1.Barricade));
    }), new Effect_1.default((unit) => {
        unit.moves().set(0);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=moved.js.map