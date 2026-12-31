"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.zoneShots = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const TileImprovements_1 = require("../../../world/TileImprovements");
const Types_1 = require("../../Types");
const Actions_1 = require("../../Actions");
const Moved_1 = require("@civ-clone/core-unit/Rules/Moved");
const battles_1 = require("../../lib/battles");
const strength_1 = require("./strength");
const enemies_1 = require("../../../bombard/lib/enemies");
const sleepAboard_1 = require("../../lib/sleepAboard");
const rounds_1 = require("../../lib/rounds");
const unitTable_1 = require("../../unitTable");
/** How often each unit has fired on somebody passing this turn. */
exports.zoneShots = (0, battles_1.counted)('zone-shots');
/**
 * A unit with a zone of control, or in a Fortress, fires on an enemy that goes from one tile next to it to another: once
 *  a turn, for a hit point, and never the last.
 */
const getRules = (game) => {
    const controls = (unit) => {
        var _a, _b;
        return unit instanceof Types_1.Land &&
            // Not from a ship's hold.
            !(0, sleepAboard_1.isLandUnitAtSea)(unit) &&
            unit.attack().value() > 0 &&
            (((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.abilities) === null || _b === void 0 ? void 0 : _b.includes('controlsZone')) ||
                game.tileImprovements
                    .getByTile(unit.tile())
                    .some((improvement) => improvement instanceof TileImprovements_1.Fortress));
    };
    return [
        new Moved_1.default('civ3-unit:unit/moved/zone-shots', new Criterion_1.default((unit, action) => unit instanceof Types_1.Land &&
            !unit.destroyed() &&
            // Nor at one in a ship's hold as it sails by.
            !(0, sleepAboard_1.isLandUnitAtSea)(unit) &&
            (action instanceof Actions_1.Move || action instanceof Actions_1.SneakMove) &&
            action.from() !== action.to()), new Effect_1.default((unit, action) => {
            const beside = new Set(action.from().getNeighbours());
            action
                .to()
                .getNeighbours()
                .filter((tile) => beside.has(tile))
                .flatMap((tile) => game.units.getByTile(tile))
                .filter((other) => (0, enemies_1.default)(other.player(), unit.player(), game) &&
                controls(other) &&
                exports.zoneShots.of(other, game) === 0)
                .forEach((other) => {
                if (unit.hitPoints()[0] <= 1) {
                    return;
                }
                exports.zoneShots.add(other, game);
                const defence = unit.defence().value() *
                    (1 +
                        (0, strength_1.defenceBonuses)(unit, other, game).reduce((total, [, percent]) => total + percent, 0) /
                            100);
                if (game.rng() < (0, rounds_1.roundChance)(other.attack().value(), defence)) {
                    unit.setDamage(unit.damage() + 1);
                    game.engine.emit('unit:zone-shot', other, unit);
                }
            });
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=zoneShots.js.map