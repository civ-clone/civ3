"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.canSee = exports.inSight = void 0;
const structures_1 = require("../../structures/lib/structures");
const reconnaissance_1 = require("./reconnaissance");
const steps_1 = require("../../unit/lib/steps");
const plans_1 = require("../../espionage/lib/plans");
/** The tiles `player` sees now: those in sight of its units and Outposts, those its aircraft looked at this turn, those of the
 *  units in plans it stole this turn, and those next to its cities. */
const inSight = (player, { cities, strategyNotes, tileImprovements, turn, units }) => new Set([
    ...units
        .getByPlayer(player)
        .filter((unit) => !unit.destroyed())
        .flatMap((unit) => unit.tile().getSurroundingArea(unit.visibility().value()).entries()),
    ...(0, structures_1.outpostsOf)(player, { tileImprovements }).flatMap((tile) => tile.getSurroundingArea((0, structures_1.outpostSight)(tile)).entries()),
    ...(0, reconnaissance_1.reconnoitred)(player, { strategyNotes, turn }).flatMap((tile) => tile.getSurroundingArea(reconnaissance_1.RECONNAISSANCE_SIGHT).entries()),
    ...(0, plans_1.tilesInPlans)(player, { strategyNotes, turn, units }),
    ...cities
        .getByPlayer(player)
        .filter((city) => !city.destroyed())
        .flatMap((city) => city.tile().getSurroundingArea(1).entries()),
]);
exports.inSight = inSight;
/** Whether `player` sees `tile` now: `inSight`, for one tile. */
const canSee = (player, tile, { cities, strategyNotes, tileImprovements, turn, units }) => cities
    .getByPlayer(player)
    .some((city) => !city.destroyed() && (0, steps_1.default)(city.tile(), tile) <= 1) ||
    units
        .getByPlayer(player)
        .some((unit) => !unit.destroyed() &&
        (0, steps_1.default)(unit.tile(), tile) <= unit.visibility().value()) ||
    (0, structures_1.outpostsOf)(player, { tileImprovements }).some((outpost) => (0, steps_1.default)(outpost, tile) <= (0, structures_1.outpostSight)(outpost)) ||
    (0, reconnaissance_1.reconnoitred)(player, { strategyNotes, turn }).some((looked) => (0, steps_1.default)(looked, tile) <= reconnaissance_1.RECONNAISSANCE_SIGHT) ||
    (0, plans_1.tilesInPlans)(player, { strategyNotes, turn, units }).includes(tile);
exports.canSee = canSee;
exports.default = exports.inSight;
//# sourceMappingURL=sight.js.map