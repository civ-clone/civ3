"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.campsOn = exports.CAMP_GOLD = void 0;
const BarbarianCamp_1 = require("../../BarbarianCamp");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Yields_1 = require("@civ-clone/library-city/Yields");
const Types_1 = require("../../../unit/Types");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const Removed_1 = require("@civ-clone/core-tile-improvement/Rules/Removed");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
/** What is found in a camp. */
exports.CAMP_GOLD = 25;
const campsOn = (tile, { tileImprovements }) => tileImprovements
    .getByTile(tile)
    .filter((improvement) => improvement instanceof BarbarianCamp_1.default);
exports.campsOn = campsOn;
/** A civilization's land unit that walks into a camp scatters it, and its player keeps the gold there. */
const getRules = (game) => [
    new Moved_1.default('civ3-barbarians:unit/moved/scatter-camp', new Criterion_1.default((unit, action) => unit instanceof Types_1.Land &&
        !unit.destroyed() &&
        action.to() === unit.tile() &&
        !(0, isBarbarian_1.default)(unit.player())), new Criterion_1.default((unit) => (0, exports.campsOn)(unit.tile(), game).length > 0), new Effect_1.default((unit) => {
        const tile = unit.tile();
        (0, exports.campsOn)(tile, game).forEach((camp) => game.rules.process(Removed_1.default, tile, camp));
        game.playerTreasuries
            .getByPlayerAndType(unit.player(), Yields_1.Gold)
            .add(exports.CAMP_GOLD);
        game.engine.emit('barbarians:camp-scattered', unit.player(), tile, exports.CAMP_GOLD);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=moved.js.map