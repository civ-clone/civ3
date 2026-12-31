"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.canSee = exports.inSight = void 0;
const steps_1 = require("../../unit/lib/steps");
/** The tiles `player` sees now: those in sight of its units, and those next to its cities. */
const inSight = (player, { cities, units }) => new Set([
    ...units
        .getByPlayer(player)
        .filter((unit) => !unit.destroyed())
        .flatMap((unit) => unit.tile().getSurroundingArea(unit.visibility().value()).entries()),
    ...cities
        .getByPlayer(player)
        .filter((city) => !city.destroyed())
        .flatMap((city) => city.tile().getSurroundingArea(1).entries()),
]);
exports.inSight = inSight;
/** Whether `player` sees `tile` now: `inSight`, for one tile. */
const canSee = (player, tile, { cities, units }) => cities
    .getByPlayer(player)
    .some((city) => !city.destroyed() && (0, steps_1.default)(city.tile(), tile) <= 1) ||
    units
        .getByPlayer(player)
        .some((unit) => !unit.destroyed() &&
        (0, steps_1.default)(unit.tile(), tile) <= unit.visibility().value());
exports.canSee = canSee;
exports.default = exports.inSight;
//# sourceMappingURL=sight.js.map