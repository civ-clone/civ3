"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Actions_1 = require("../../Actions");
const TileImprovements_1 = require("../../../world/TileImprovements");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Types_1 = require("../../Types");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const structures_1 = require("../../../structures/lib/structures");
const nationOf_1 = require("../../lib/nationOf");
const routes_1 = require("../../lib/routes");
const stepOf_1 = require("@civ-clone/base-unit-action-rules/lib/stepOf");
/**
 * A Barricade ends the turn of a land unit that steps onto it, guarded or not, unless it is on its own player's land or that
 *  of somebody who lets it through. On nobody's land it is whoever's colony or structure is there, or else whose
 *  units are there already.
 */
const getRules = (game) => [
    new Moved_1.default('civ3-unit:unit/moved/barricade', new Criterion_1.default((unit, action) => unit instanceof Types_1.Land &&
        [Actions_1.Move, Actions_1.SneakMove].some((Step) => (0, stepOf_1.default)(action) instanceof Step) &&
        action.from() !== action.to() &&
        unit.tile() === action.to()), new Criterion_1.default((unit) => game.tileImprovements
        .getByTile(unit.tile())
        .some((improvement) => improvement instanceof TileImprovements_1.Barricade)), new Criterion_1.default((unit) => {
        if ((0, TileOwner_1.holderOf)(unit.tile()) !== null) {
            return !(0, routes_1.default)(game, unit.player(), unit.tile());
        }
        const builder = (0, structures_1.builderOn)(unit.tile(), game);
        return builder !== null
            ? builder !== unit.player()
            : !game.units.getByTile(unit.tile()).some((other) => other !== unit &&
                other.player() === unit.player() &&
                // Nor those it has just captured there.
                !(0, nationOf_1.isForeign)(other, game));
    }), new Effect_1.default((unit) => {
        unit.moves().set(0);
        unit.setActive(false);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=barricades.js.map